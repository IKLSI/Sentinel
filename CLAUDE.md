# Contexte du projet

**But métier** : SaaS multi-tenant de tech health. Branche des dépôts GitHub/GitLab, parse leurs manifestes de dépendances, croise avec OSV (vulnérabilités), les registries publics (versions) et endoflife.date (runtimes EOL), calcule un score de santé A→F par projet. Autour : tickets, conformité, SBOM, déploiements, audit, correction automatique via Renovate. Inscription publique, landing, scan public anonyme. Aucune facturation, aucun plan ni quota → `README.md` §"Fonctionnalités"

**Valeur principale** : seuls les manifestes sont lus, jamais le code ; score et barème calculés et exposés par le backend (`GET /api/public/scoring-model`) → `docs/backend/domaine.md`

**Contraintes non négociables** :

- RLS PostgreSQL jamais contournée, accès transverse uniquement via `ISystemScope` → `docs/backend/multi-tenant.md`
- Noms et namespaces des types ciblés par Hangfire figés (persistés en base) → `docs/backend/jobs.md` §4
- Codes et messages d'erreur d'API **en anglais** : override assumé de la règle française du CLAUDE.md global ; traduction via `server/src/API/Resources/Locales/{en-US,fr-FR}.json`
- Contrat temps réel généré (`contract.gen.ts`) régénéré et committé dès que `Domain/Constants/Realtime{Constants,Resources}.cs` bouge, sinon la CI échoue → `docs/backend/realtime.md`
- Mono-instance : caches, rate limiting et SignalR in-process, pas de backplane → `docs/backend/domaine.md` §5
- Base de dev **distante et partagée** (Supabase) : démarrer l'API applique les migrations et lance `DataSeeder`. Ne jamais la démarrer sans le dire

**Technologies majeures** : .NET 11, Clean Architecture, EF Core 11 + Npgsql, Hangfire, Serilog, JWT, SignalR, QuestPDF/ClosedXML, Scalar · React 19, TypeScript 7, Vite 8, TanStack Router/Query, MUI v9, react-hook-form + zod, axios, i18next, Biome, knip, Vitest · PostgreSQL (RLS) → `server/Sentinel.slnx`, `client/package.json`

**Dépôt** : `server/` (`src/{Domain,Application,Infrastructure,API}`, `tests/Sentinel.Tests`) · `client/` (SPA, `scripts/`) · `.github/workflows/` (`build-test-audit.yml` : CI ; `renovate-fix.yml` : correction automatique) · `docs/` (référence pour Claude). Déploiement : API conteneurisée (`server/Dockerfile`), front sur Vercel (`client/vercel.json`) → `README.md`

# Documentation

Trois couches, chargées seulement quand c'est utile : ce fichier (toujours chargé) → **skills** `.claude/skills/` (workflows déclenchés selon l'intention) → **`docs/`** (référence, lue quand un skill ou la table ci-dessous y renvoie). `README.md` reste la doc humaine : installation, variables d'environnement, déploiement, code généré, correction automatique.

**Lire uniquement le fichier, et si possible la section, du sujet touché.** Une doc déjà lue dans la session n'est pas relue. Un sous-agent reçoit dans son prompt les chemins des fichiers de doc utiles à sa tâche.

| Avant de… | Lire |
| --- | --- |
| Modifier un `.cs` | `docs/backend/architecture.md` (section du sujet) |
| Toucher tenant, filtres EF, RLS | `docs/backend/multi-tenant.md` |
| Émettre ou consommer un événement temps réel | `docs/backend/realtime.md` |
| Créer ou modifier un job Hangfire | `docs/backend/jobs.md` |
| Toucher auth, sessions, tokens, clés API | `docs/backend/auth.md` |
| Toucher scan, parseur, inventaire, versions, GitLab | `docs/backend/scanning.md` |
| Toucher score, EOL, tickets, déploiements | `docs/backend/domaine.md` |
| Changer le schéma | `docs/backend/migrations.md` |
| Modifier un `.ts` / `.tsx` | `docs/frontend/architecture.md` |
| Créer ou modifier un composant, une page | + `docs/frontend/ui.md`, puis `/style-guide` |
| Écrire un `*Tests.cs` | `docs/testing/backend.md` |
| Écrire un `*.test.ts(x)` | `docs/testing/frontend.md` |
| Déploiement, variables d'environnement | `README.md` §"Configuration" |

**Skills** : `create-feature` orchestre une fonctionnalité de bout en bout. Back : `create-entity`, `add-migration`, `create-repository`, `create-use-case`, `create-route`. Front : `create-domain`, `create-page`, `create-form`, `create-table`. Tests : `write-backend-tests`, `write-frontend-tests`. Fin : `feature-dod`, `commit`. Sentinel : `add-manifest-parser`, `add-realtime-resource`.

# Commandes

```bash
pnpm --prefix client dev                                                 # API + front

dotnet build server/Sentinel.slnx -c Release                             # gate
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj  # gate
pnpm --prefix client check && pnpm --prefix client lint:dead            # gate — Biome, knip
pnpm --prefix client build && pnpm --prefix client test                 # gate

pnpm --prefix client generate:api        # OpenAPI → types + routes ; backend démarré (localhost:5000), demander avant
pnpm --prefix client generate:realtime   # contrat SignalR depuis le C# ; aucun backend requis
pnpm --prefix client release             # bump client/package.json, tag et push sur la branche courante
```

- La CI (`build-test-audit.yml`) rejoue ces gates et ajoute : `pnpm audit --audit-level high`, audit NuGet (`--vulnerable --include-transitive`), gitleaks sur tout l'historique, dependency-review sur PR. Aucun seuil de couverture, artifacts seulement.
- Config de démarrage : aucun `UserSecretsId`, tout passe par variables d'environnement. Obligatoires même en Development : `ConnectionStrings__DefaultConnection`, `Jwt__Secret`, `DataProtection__CertBase64` → liste complète dans `README.md` §"Configuration".

# Règles

## Architecture backend-first

Backend = logique métier COMPLÈTE | Frontend = affichage et collecte UNIQUEMENT. Validation UX côté front acceptée (format email, champs requis). En cas de doute → traitement backend.

## Code auto-descriptif — RÈGLE ABSOLUE

Aucun commentaire dans le code : ni ligne, ni bloc, ni `///` XML doc, ni JSDoc/TSDoc. Un nom explicite, une fonction extraite ou un nom de test disent la même chose sans se périmer. Ce qui mérite d'être écrit va dans `docs/`. Seules exceptions : directives exigées par un outil (`biome-ignore`, `#pragma`), en-têtes de licence.

## Règles transverses back + front

- **Le front ne recopie aucune règle métier ni aucun seuil** (score, EOL, historique de tickets) : il affiche ce que l'API calcule.
- **Toute liste servie par l'API est paginée, cherchée et triée par le serveur** (`PagedResult`, `useServerListing`), jamais chargée en entier pour être filtrée côté front.
- **Traductions** : source unique = locales backend ; toute clé ajoutée dans `en-US.json` **et** `fr-FR.json`, à la même position.

## Conventions

- **API** : routes en kebab-case (`api/settings/api-keys`), contrôleurs sans logique → `docs/backend/architecture.md` §7
- **Paquets** : `pnpm` uniquement côté frontend
- **Lint** : Biome sur `client/src` et `client/scripts` ; knip pour le code mort
- **UI** : consulter `/style-guide` (dev only, `client/src/components/routes/Dev/StyleGuide`) avant tout travail UI

# Qualité

## Stratégie de tests

**OBLIGATOIRE — les tests ne sont jamais écrits d'office.** Le code d'abord, puis la main est rendue. Les cas à tester sont **proposés** via `AskUserQuestion` (une ligne par cas, avec le niveau : unitaire / intégration / frontend), et seuls les cas retenus sont écrits → skill `create-feature`. Quand tester et à quel niveau → `docs/testing/backend.md` §2, `docs/testing/frontend.md` §5.

**Avant de rendre une tâche** : faire passer les gates concernés par la modification.

## Branches

L'utilisateur travaille directement sur `main` dans ce projet. Commits Gitmoji en français (skill `commit`). Aucun push sans demande explicite.

# Pièges connus

- `openapi-typescript` est figé en v6 : les versions suivantes exigent une API compilateur absente de TypeScript 7
- Sans Docker ni `SENTINEL_TEST_POSTGRES`, les tests d'intégration sont skippés en local (échec en CI) : InMemory ne couvre ni la RLS ni le relationnel
- `dotnet ef` sans `ConnectionStrings__DefaultConnection` retombe sur `localhost` alors que la base de dev est distante
- Démarrer l'API (pour `generate:api` notamment) applique les migrations et lance `DataSeeder` sur la base de dev partagée
- `core.autocrlf=true` sort les fichiers en CRLF alors que Biome exige LF : `pnpm --prefix client exec biome format --write src scripts` règle la copie locale sans diff git
