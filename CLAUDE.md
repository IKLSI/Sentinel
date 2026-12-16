# CLAUDE.md — Sentinel

## Projet

SaaS multi-tenant de tech health : branche des dépôts GitHub/GitLab, parse leurs manifestes de dépendances, croise avec OSV (vulnérabilités), les registries publics (versions) et endoflife.date (runtimes EOL), calcule un score de santé par projet. Autour : tickets, conformité, SBOM, audit. SaaS ouvert : inscription publique, landing, scan public anonyme. Aucune facturation, aucun plan ni quota.

`Organization` → `Project` → `Dependency`/`Runtime`/`Vulnerability`, plus `Ticket`. Rôles : `Admin`, `Developer`. Features `Application/` nommées comme l'UI : `Projects/` (CRUD, détail, import, badge, export Excel), `Scanning/` (scan, parseurs, déclenchement, annulation, progression), `Deployments/` (déploiements : comparaison de deux refs du dépôt — configuration, migrations, runtimes, dépendances, notes de version ; côté SPA, onglet « Déploiements » du détail projet (`features/deployments/`, `?tab=deployments&base=&head=`) : en-tête unique (sélecteurs, badge « i » listant les analyses, verdict et chiffres clés), puis une colonne principale (points à vérifier, dépendances avec filtre en pastilles par écosystème) et une colonne de notes de version, le tout dans le scroll de page ; aucun score de risque), `Suppressions/`, `Remediation/`, `Compliance/`, `Sbom/`, `PublicScan/`, `ScoringModel/`, `RuntimeLifecycles/` ; règles de score dans `Domain/TechHealth/`.

## Stack

- Backend : .NET 11, Clean Architecture, EF Core 11 + Npgsql, Hangfire, Serilog, JWT, SignalR, QuestPDF/ClosedXML, Scalar
- Frontend : React 19, TypeScript 7, Vite 8, TanStack Router/Query, MUI v9, react-hook-form + zod, axios, Biome, Vitest
- PostgreSQL (isolation par Row Level Security), base de dev distante (Supabase). Docker non requis en local, sauf pour les tests d'intégration (Testcontainers)
- Déploiement : API conteneurisée via `server/Dockerfile` (multi-stage, utilisateur non-root, `HEALTHCHECK` sur `/health`, port lu dans `PORT`) ; front sur Vercel (`client/vercel.json` : rewrites SPA + CSP et en-têtes de sécurité). Mono-instance. `README.md` = doc humaine (installation, variables d'environnement, déploiement) : la tenir à jour quand la config change

## Commandes et vérifications

```bash
pnpm dev                                          # API + front (racine)

dotnet build Sentinel.slnx -c Release                                     # gate
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj   # gate
pnpm --prefix client check && pnpm --prefix client lint:dead          # gate — Biome, knip
pnpm --prefix client build && pnpm --prefix client test               # gate

pnpm --prefix client generate:api               # OpenAPI → types + routes ; backend démarré requis (localhost:5000)
pnpm --prefix client generate:realtime          # contrat SignalR depuis le C# ; aucun backend requis

dotnet ef migrations add <Nom> --project server/src/Infrastructure --startup-project server/src/API
```

- **Avant de rendre une tâche** : faire passer les `gate` concernés par la modification
- Si `Domain/Constants/Realtime{Constants,Resources}.cs` a bougé : regénérer le contrat et committer `contract.gen.ts`, sinon la CI échoue
- La CI (`.github/workflows/ci.yml`) rejoue cette même chaîne et ajoute : `pnpm audit --audit-level high`, audit NuGet (`--vulnerable --include-transitive`), gitleaks sur tout l'historique, dependency-review sur PR. Aucun seuil de couverture — artifacts seulement
- Migrations appliquées au démarrage, `DataSeeder` en Development. Ne jamais rééditer une migration déjà appliquée : en ajouter une nouvelle
- **Config de démarrage** : pas de `UserSecretsId`, tout passe par variables d'environnement. Obligatoires même en Development : `ConnectionStrings__DefaultConnection`, `Jwt__Secret` (≥ 32 octets), `DataProtection__CertBase64` (PFX base64 protégeant le key ring). Hors Development en plus : `Frontend__BaseUrl`, `ForwardedHeaders__KnownProxies`/`KnownNetworks`. Optionnels : `ConnectionStrings__Migrations` (propriétaire du schéma distinct du rôle applicatif), `RepositoryHosts__GitHubToken`, `Remediation__{GitHubToken,WorkflowRepository,WorkflowFile,WorkflowRef,CallbackBaseUrl}` (correction automatique via Renovate dans un run GitHub Actions, cf. README)
- Workflow `backup-database.yml` : dump nocturne chiffré, restauration vérifiée (policies RLS, clés Data Protection), conservé 7 jours en artifact GitHub
- `scripts/release.mjs` (`pnpm release`) : bump de `client/package.json`, tag et push sur la branche courante

Détails backend : `server/CLAUDE.md`. Détails frontend : `client/CLAUDE.md`. Skills de projet : `add-endpoint`, `add-migration`, `add-frontend-feature`.

## Conventions

- **Messages et codes d'erreur d'API en anglais** — override assumé de la règle française du CLAUDE.md global ; traduction utilisateur via les fichiers de locales
- `pnpm` uniquement côté frontend
- Avant tout travail UI : consulter `/style-guide` (dev only, `features/styleGuide/pages/StyleGuidePage`) pour les tokens et patterns réels

## Pièges connus

- `openapi-typescript` est figé en v6 : les versions suivantes exigent une API compilateur absente de TypeScript 7
- Sans Docker ni `SENTINEL_TEST_POSTGRES`, les tests d'intégration sont skippés en local : InMemory ne couvre ni la RLS ni le relationnel
- `dotnet ef` sans `ConnectionStrings__DefaultConnection` retombe sur `localhost` alors que la base de dev est distante
- Démarrer l'API (pour `generate:api` notamment) applique les migrations et lance `DataSeeder` sur la base de dev partagée
