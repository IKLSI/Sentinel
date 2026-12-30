<h1 align="center">Sentinel</h1>

<p align="center"><strong>Ne laissez plus une dépendance devenir une faille.</strong><br>Suivi de la santé technique de vos dépôts GitHub et GitLab, avec un score de A à F par projet.</p>

<p align="center">
  <a href="https://github.com/IKLSI/Sentinel/actions/workflows/build-test-audit.yml"><img alt="CI" src="https://github.com/IKLSI/Sentinel/actions/workflows/build-test-audit.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-blue.svg"></a>
  <img alt=".NET 11" src="https://img.shields.io/badge/.NET-11-512bd4.svg">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca.svg">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-RLS-336791.svg">
</p>

Sentinel lit les manifestes de dépendances de vos dépôts, les croise avec [OSV](https://osv.dev) (vulnérabilités), les registries publics (versions) et [endoflife.date](https://endoflife.date) (runtimes en fin de vie), puis calcule un score de santé par projet. Seuls les manifestes sont lus, jamais votre code.

<p align="center">
  <img alt="Tableau de bord Sentinel : score du parc, vulnérabilités, tickets prioritaires, projets" src="client/public/landing/demo-poster.webp" width="100%">
</p>

## Fonctionnalités

- **Score de santé A→F** par projet (vulnérabilités, failles exploitées, versions en retard, runtimes en fin de vie), barème public.
- **Vulnérabilités** OSV triées par priorité de correction (gravité CVSS, probabilité d'exploitation EPSS, failles exploitées KEV), détail dépliable, exceptions et correction automatique par pull/merge request via [Renovate](https://github.com/renovatebot/renovate).
- **Inventaire** multi-écosystèmes (npm, Python, JVM, .NET, Go, Ruby, PHP, Dart, Swift…), **runtimes** EOL, **déploiements** (comparaison de deux références).
- **Tickets**, **conformité**, **SBOM** (CycloneDX, SPDX), exports Excel/PDF, badge, journal d'audit.
- **Scan public anonyme** et **multi-tenant** (rôles `Admin`/`Developer`, Row Level Security, temps réel SignalR).

## Architecture

```mermaid
flowchart LR
    Web["SPA React<br/>(Vercel)"] -->|HTTPS + SignalR| API["API ASP.NET Core<br/>(.NET 11)"]
    API --> DB[("PostgreSQL<br/>Row Level Security")]
    API --> Jobs["Hangfire<br/>scans planifiés"]
    Jobs --> DB
    API --> Hosts["GitHub / GitLab"]
    API --> OSV["OSV"]
    API --> Reg["Registries<br/>npm, PyPI, NuGet, deps.dev…"]
    API --> EOL["endoflife.date"]
```

Couches : `Domain` ← `Application` ← `Infrastructure` / `API`. Toute sortie réseau passe par un port défini dans `Domain`.

**Stack** : .NET 11, EF Core 11 + Npgsql, Hangfire, SignalR, Serilog · React 19, TypeScript 7, Vite 8, TanStack Router/Query, MUI 9 · PostgreSQL.

## Prérequis

- [.NET SDK 11](https://dotnet.microsoft.com/download)
- Node.js 26 et pnpm 12 (`corepack enable` ou `npm i -g pnpm`)
- Une base PostgreSQL accessible (locale ou distante)
- Docker, uniquement pour lancer les tests d'intégration en local

## Installation

```bash
git clone https://github.com/IKLSI/Sentinel.git
cd Sentinel
pnpm --prefix client install
dotnet restore server/Sentinel.slnx
```

`pnpm --prefix client dev` lance l'API et le front ensemble (`dev:web` pour le front seul).

## Configuration

Le backend se configure par **variables d'environnement** (séparateur `__` pour les sections). `server/src/API/appsettings.json` ne contient que des valeurs vides : ne jamais y écrire de secret.

### Obligatoires (tous environnements)

| Variable | Rôle |
| --- | --- |
| `ConnectionStrings__DefaultConnection` | Chaîne de connexion Npgsql du rôle applicatif |
| `Jwt__Secret` | Clé de signature des JWT, au moins 32 octets |
| `DataProtection__CertBase64` | Certificat PFX encodé en base64, qui chiffre le trousseau de clés Data Protection (tokens d'intégration chiffrés en base) |

### Obligatoires hors Development

| Variable | Rôle |
| --- | --- |
| `Frontend__BaseUrl` | URL publique du front (liens des e-mails, origine CORS autorisée) |
| `ForwardedHeaders__KnownProxies__0` ou `ForwardedHeaders__KnownNetworks__0` | Reverse-proxy de confiance, indispensable au rate limiting par IP |

Au démarrage hors Development, l'API refuse aussi un rôle Postgres superuser ou `BYPASSRLS` : la RLS serait inopérante.

### Optionnelles

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `ConnectionStrings__Migrations` | `DefaultConnection` | Rôle propriétaire du schéma, utilisé pour appliquer les migrations |
| `RepositoryHosts__GitHubToken` | vide | Token GitHub serveur, utilisé uniquement pour lever le quota sur les dépôts **publics** |
| `Remediation__GitHubToken`, `Remediation__WorkflowRepository`, `Remediation__WorkflowFile`, `Remediation__WorkflowRef`, `Remediation__CallbackBaseUrl` | vide / vide / `renovate-fix.yml` / `main` / vide | Correction automatique des vulnérabilités (voir [Correction automatique](#correction-automatique)). Toutes requises pour activer le bouton ; `CallbackBaseUrl` = URL HTTPS publique de l'API |
| `Email__Host`, `Email__Port`, `Email__Username`, `Email__Password`, `Email__FromAddress`, `Email__FromName` | port 587 | SMTP des e-mails transactionnels |
| `Cors__AllowedOrigins__0`, `Support__Email` | `Frontend__BaseUrl` / vide | Origines CORS supplémentaires, adresse de support |
| `Jwt__*`, `Cookie__*`, `Database__*` | voir `appsettings.json` | Durées des jetons, cookie du refresh token, réglages du pool Npgsql |
| `PORT` | 8080 | Port d'écoute dans l'image Docker |

Le cookie du refresh token est `Secure` hors développement. Front et API sur des sites distincts (ex. Vercel et Render) : définir `Cookie__SameSite=None` et lister l'origine du front dans `Frontend__BaseUrl` / `Cors__AllowedOrigins__0`. Sur le même site, renseigner le domaine parent dans `Cookie__Domain`.

Côté front, `VITE_API_URL` indique l'URL de l'API au build. Vide en développement : le serveur Vite proxifie `/api` et `/hubs` vers `http://localhost:5000`.

### Générer le certificat Data Protection

```bash
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 3650 -nodes -subj "/CN=Sentinel DataProtection"
openssl pkcs12 -export -out dataprotection.pfx -inkey key.pem -in cert.pem -passout pass:
base64 -w0 dataprotection.pfx   # valeur de DataProtection__CertBase64
```

Conservez ce certificat : sans lui, les tokens d'intégration déjà chiffrés en base deviennent illisibles.

## Vérifications

```bash
dotnet build server/Sentinel.slnx -c Release
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj
pnpm --prefix client check && pnpm --prefix client lint:dead
pnpm --prefix client build && pnpm --prefix client test
```

Les tests d'intégration démarrent un PostgreSQL via Testcontainers (Docker requis) ou utilisent `SENTINEL_TEST_POSTGRES`. Sans l'un ni l'autre, ils sont ignorés en local et échouent en CI.

## Code généré

`pnpm --prefix client generate:api` (API démarrée sur `localhost:5000`) produit `api.gen.ts` et `api-routes.gen.ts` ; `pnpm --prefix client generate:realtime` produit `contract.gen.ts`. Ces fichiers ne s'éditent jamais à la main ; la CI échoue si le contrat temps réel est désynchronisé.

## Correction automatique

Le bouton « Corriger les N vulnérabilités » de la fiche projet ouvre une seule merge/pull request qui monte chaque dépendance directe vulnérable à sa version corrective. Le travail est fait par [Renovate](https://github.com/renovatebot/renovate) (AGPL-3.0, non modifié) dans un run GitHub Actions éphémère (`.github/workflows/renovate-fix.yml`), jamais dans l'API.

1. Le workflow doit être présent sur la branche par défaut d'un dépôt **privé** dédié qui en reprend une copie : les paramètres et les logs d'un run sont visibles dans l'onglet Actions. L'API vérifie la visibilité du dépôt avant chaque déclenchement et refuse de lancer le run sur un dépôt public.
2. Créer un token GitHub fine-grained limité à ce dépôt (**Actions : Read and write**) et le renseigner dans `Remediation__GitHubToken`, avec les autres variables `Remediation__*` ci-dessus.
3. Les organisations doivent fournir un token **en écriture** : scope `api` sur GitLab, `Contents` et `Pull requests` en écriture sur GitHub.

Le bouton « Mettre à jour les librairies » de l'onglet Dépendances suit le même circuit sur la branche `sentinel/update-libraries` : toutes les versions mineures et correctives, plus les versions majeures cochées. Une librairie dont la dernière version est majeure et qui n'est pas cochée n'est pas mise à jour.

Déroulé : l'API déclenche le workflow (`workflow_dispatch`), le run récupère sa configuration Renovate via un ticket à usage unique valable 15 minutes, puis Renovate ouvre la MR sur la branche `sentinel/fix-vulnerabilities` (paquets, montées de version, CVE corrigées, montées majeures signalées). Une seule correction à la fois par projet, et une seule mise à jour des librairies. En fin de run, le workflow notifie l'API ; sans notification, un job Hangfire vérifie l'état toutes les 2 minutes. Compter 3 à 5 minutes.

Limites : GitHub et gitlab.com uniquement (pas d'instance GitLab auto-hébergée), dépendances directes avec version corrective connue, pas de registries privés ; les minutes GitHub Actions gratuites (2 000/mois sur un dépôt privé) sont partagées par toutes les organisations, chacune étant limitée à 30 corrections et mises à jour par mois.

## Notifications Teams

Chaque projet peut poster une carte dans sa propre conversation Teams à chaque alerte de sécurité : nouvelles vulnérabilités au-dessus du seuil de l'organisation, plus, quel que soit le seuil, les failles exploitées (KEV) et les paquets malveillants (`MAL-`). Aucune variable d'environnement : tout se règle par projet.

1. Dans Teams, ouvrir le canal ou la conversation cible, menu **⋯ → Workflows**, puis choisir le modèle **Publier dans un canal quand une requête webhook est reçue** (ou son équivalent pour une conversation de groupe).
2. Valider la création : Teams affiche une **URL** à copier. Elle contient un secret, à ne pas partager.
3. Dans Sentinel, **Projets → paramètres du projet** (rôle `Admin`), coller l'URL dans **Webhook Teams** et enregistrer. L'URL est chiffrée en base et n'est plus jamais réaffichée.
4. **Envoyer un test** vérifie la liaison ; **Supprimer** désactive les notifications du projet.

Un workflow par conversation : chaque projet pointe vers l'URL de son propre workflow, donc vers sa propre conversation. Seules les URL en `https` sur `*.logic.azure.com`, `*.webhook.office.com` ou `*.powerplatform.com` sont acceptées ; l'envoi échoue sur toute adresse privée. Les alertes par email aux administrateurs continuent en parallèle.

<br>

<div align="center">

<a href="https://github.com/IKLSI"><img alt="Par KLS" src="https://img.shields.io/badge/Par-KLS-111827?style=for-the-badge&logo=github&logoColor=white"></a>
<a href="LICENSE"><img alt="Licence MIT" src="https://img.shields.io/badge/Licence-MIT-4f46e5?style=for-the-badge"></a>

</div>
