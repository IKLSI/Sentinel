# Backend — Architecture

Racine : `server/src/`. Lire uniquement la section du sujet touché.

## 1. Couches

`Domain` ← `Application` ← `Infrastructure` / `API`.

- `Domain` : entités, règles pures (`Domain/TechHealth/`, `Domain/Versioning/`), constantes (`Domain/Constants/`), ports (`Domain/Abstractions/`), interfaces de repositories et projections `*Rows` (`Domain/Repositories/`). **Aucun DTO.**
- `Application` : use cases, DTO, validators, corps des jobs. Features nommées comme l'UI : `Projects/` (CRUD, détail, import, badge, export Excel), `Scanning/`, `Deployments/`, `Suppressions/`, `Remediation/`, `Compliance/`, `Sbom/`, `PublicScan/`, `ScoringModel/`, `RuntimeLifecycles/`, `Tickets/`, `Users/`, `Auth/`…
- `Infrastructure` : EF Core, repositories, clients HTTP, adaptateurs Hangfire, email, localisation.
- `API` : contrôleurs, middlewares, hub SignalR, hébergement.

## 2. Injection de dépendances par couche

1. `Application/DependencyInjection.cs` : `AddApplication()` scanne par réflexion les types `IService` et `IValidator`. Aucun enregistrement manuel d'un service.
2. `Infrastructure/DependencyInjection.cs` : `AddInfrastructure(configuration)` enregistre DbContext, intercepteurs, repositories, clients HTTP, adaptateurs.
3. `API/Extensions/ServiceCollectionExtensions.*.cs` ne garde que présentation et hébergement : settings, auth, CORS, Hangfire, Data Protection, SignalR, OpenAPI, rate limiting.
4. `API/Program.cs` compose, aucun enregistrement direct.

## 3. Use case (vertical slice)

- Dossier `Application/{Feature}/{UseCase}/` : `{Nom}Service.cs` (`IService`, constructeur primaire, méthode `ExecuteAsync`, retourne `Result` / `Result<T>`) + `{Nom}Validator.cs` (`IValidator`).
- Références : `Application/Auth/Login/`, `Application/Tickets/Create/` + `TicketsController.CreateTicket`.
- Données scopées par `ITenantContext` (→ `docs/backend/multi-tenant.md`).
- Une mutation diffuse un événement temps réel **après commit** (→ `docs/backend/realtime.md`).

## 4. DTO

1. Placés dans la slice qui les consomme (`Application/Auth/Login/LoginRequest.cs`), remontés dans `Application/{Feature}/` s'ils servent plusieurs slices, dans `Application/Common/Contracts/` s'ils sont transverses (`PagedResult`, `ApiMessageResponse`).
2. DTO qui recopie une entité champ à champ : projection statique dans le DTO, passée à une méthode générique du repository (`…<TModel>(…, Expression<Func<T, TModel>> projection, ct)`).
   ```csharp
   public static readonly Expression<Func<Ticket, TicketDto>> FromTicket = ticket => new TicketDto
   ```
   Exemples : `Application/Tickets/TicketDto.cs`, `Application/ApiKeys/GetAll/ApiKeyDto.cs`, `Application/Projects/Options/ProjectOptionDto.cs`.
3. Projections `Domain/Repositories/*Rows.cs` + mapping dans le service conservées pour : agrégations, logique d'interprétation (`TicketHistoryMapper`), traductions SQL incertaines (`enum.ToString()`, convertisseurs).

## 5. Settings

Placés dans la couche qui les consomme :

- `Application/Options/` : Jwt, Frontend, Support
- `API/Options/` : Cookie, Cors, DataProtection, ForwardedHeaders
- `Infrastructure/Data/DatabaseSettings.cs`, `Infrastructure/Email/EmailSettings.cs`, `Infrastructure/Http/RepositoryHostSettings.cs`, `Infrastructure/Http/RemediationSettings.cs`

Variables d'environnement correspondantes → `README.md` §"Configuration".

## 6. Validation

Maison, ni FluentValidation ni DataAnnotations.

- `Application/Common/ValidationErrors.cs` : API fluente `new ValidationErrors().Required(...).EmailAddress(...).MaxLength(...)`, terminée par `errors.ToResult()`.
- Codes dans `Domain/Constants/ValidationCodes.cs`. Chaque nouveau code a sa clé `validation.*` dans les deux locales (§8).

## 7. Contrôleurs

- Aucune logique. Service injecté **par action** via `[FromServices]`, jamais par le constructeur.
- Retour via `BaseController.ToActionResult(result)` ou `ToFileResult(result)` (`API/Controllers/BaseController.cs`).
- Routes en kebab-case : `[Route("api/settings/api-keys")]`, `api/tech-health/projects/{id:guid}/deployments`.
- `[AllowApiKey]` (`API/Attributes/AllowApiKeyAttribute.cs`) uniquement pour un accès machine (→ `docs/backend/auth.md`).

## 8. Erreurs et traductions

- `API/Middleware/ErrorHandlingMiddleware.cs` : exception → `(HttpStatusCode, ErrorCodes)`, écrit `ApiErrorResponse` (`API/Contracts/ApiErrorResponse.cs`, côté présentation car il porte un statut HTTP). Pas de `ProblemDetails`.
- Codes dans `Domain/Constants/ErrorCodes.cs`, au format `errors.<zone>.<cas>` (ex. `errors.settings.gitlab_instance_in_use`).
- **Codes et messages d'API en anglais** (override assumé de la règle française globale). Texte utilisateur dans `API/Resources/Locales/{en-US,fr-FR}.json`, lu par `Infrastructure/Localization/JsonLocalizer.cs`.
- Toute nouvelle clé (`validation.*`, `errors.*`, libellés) va dans **les deux** fichiers, à la même position. Le front charge ces fichiers (→ `docs/frontend/architecture.md` §"i18n").

## 9. Persistance

1. Repositories par agrégat. Écritures via `IUnitOfWorkManager.NewUnitOfWork()` puis `unitOfWork.CommitAsync(ct)` (`Domain/Abstractions/Persistence/`, implémentation `Infrastructure/Data/UnitOfWork*.cs`).
2. `ExecuteInTransactionAsync` purge le ChangeTracker : le délégué doit recharger ses entités (ex. `Application/Tickets/TicketCreator.cs`).
3. Mapping EF : une classe `IEntityTypeConfiguration<T>` par entité dans `Infrastructure/Data/Configurations/{Entité}Configuration.cs`, chargée par `ApplyConfigurationsFromAssembly`.
4. Filtres de tenant dans `SentinelContext.ApplyTenantQueryFilters` (`Infrastructure/Data/SentinelContext.cs`).
5. Schéma modifié → `docs/backend/migrations.md`.

## 10. Conventions des repositories

| Méthode | Retour |
| --- | --- |
| `GetOrDefault{By…}Async` | `T?` |
| `Get{By…}Async` | exige l'existence |
| `Exists{By…}Async` | `bool` |
| `List…Async` / `Search…Async` | collections |

- Tracking via `SingleEntityQueryOptions<T>` (entité unique, `Includes`) ou `QueryableQueryOptions` (listes), dans `Domain/Abstractions/Persistence/`. Jamais de booléen ni d'enum de tracking.
- Includes en dur (`GetOrDefault…With…Async`) tolérés seulement pour les graphes filtrés inexprimables sans EF dans `Application`.
- Listes servies à l'UI : paginées, cherchées et triées côté serveur (`PagedResult`), consommées par `useServerListing` côté front.

## 11. Appels sortants

**Aucun SDK d'accès externe ni `HttpClient` dans `Application`** : réseau, base, SMTP passent par un port `Domain/Abstractions` implémenté dans `Infrastructure`.

| Port | Implémentation (`Infrastructure/Http/`) | Cible |
| --- | --- | --- |
| `IDependencyRegistryClient` | `DependencyRegistryClient` | registries publics, deps.dev (licences) |
| `IVulnerabilityFeedClient` | `OsvVulnerabilityFeedClient` | OSV |
| `IRuntimeLifecycleClient` | `EndOfLifeRuntimeLifecycleClient` | endoflife.date |
| `IRepositoryHostClient` | façade `RepositoryHostClient` → `RepositoryHosting/GitHubRepositoryHost`, `GitLabRepositoryHost` | dépôts |
| `IRemediationRunner` | `GitHubActionsRemediationRunner` | runs GitHub Actions (Renovate) |

- Helpers partagés des hôtes dans `RepositoryHosting/RepositoryHostHttp.cs` : pagination, téléchargement borné à 5 Mo.
- Token GitHub serveur → `docs/backend/auth.md` §7. GitLab par organisation → `docs/backend/scanning.md` §6.

## 12. Exception assumée : rendu de documents

`ClosedXML`, `QuestPDF`, `CycloneDX` restent dans `Application/Exports/`, `Application/Compliance/`, `Application/Sbom/`, au plus près de la logique d'export : in-process, déterministes, sans dépendance externe. Les abstraire coûtait plus cher que ça ne rapportait.

## 13. Exports

Via `Application/Exports/ExportService*.cs`, bornés par `Domain/Constants/ExportLimits.cs` et la politique `RateLimitPolicies.Export` (`API/Constants/RateLimitPolicies.cs`).
