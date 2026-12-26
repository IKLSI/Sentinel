---
name: backend-feature
description: "Créer ou modifier du backend Sentinel : entité + configuration EF, migration (policy RLS), repository, use case (Service + Validator + DTO), endpoint de controller, ressource temps réel. Déclencher pour « crée l'entité X », « ajoute une table / une colonne », « crée une migration », « ajoute un use case », « crée le service X », « expose l'endpoint X », « ajoute une route API », « rafraîchis X en temps réel »."
---

# Backend Sentinel (entité → migration → repository → use case → route → temps réel)

Ne dérouler que les étapes utiles à la demande, **dans cet ordre**. Chaque étape renvoie à sa doc : ne lire que la section citée.

Gabarit à copier fichier par fichier : Tickets — `Domain/Entities/Ticket.cs`, `Infrastructure/Data/Configurations/TicketConfiguration.cs`, `Domain/Repositories/ITicketRepository.cs`, `Infrastructure/Repositories/TicketRepository.cs`, `Application/Tickets/{Grid,GetById,Create,Update,Delete}/`, `API/Controllers/TicketsController.cs` (tous sous `server/src/`).

## 1. Entité

Doc : `docs/backend/architecture.md` §9, `docs/backend/multi-tenant.md`.

1. `server/src/Domain/Entities/{Entité}.cs`, implémente `IEntityWithId`, `Id = Guid.CreateVersion7()` ; enums de l'entité dans le même fichier.
2. Donnée d'organisation : `OrganizationId` (directement ou via le parent).
3. `server/src/Infrastructure/Data/Configurations/{Entité}Configuration.cs` (`IEntityTypeConfiguration<T>`) : clés, longueurs (`Domain/Constants/FieldLengths.cs`), index, relations, conversions d'enum.
4. Filtre `HasQueryFilter(e => BypassTenantFilter || e.OrganizationId == CurrentOrganizationId)` dans `SentinelContext.ApplyTenantQueryFilters`.

## 2. Migration

Doc : `docs/backend/migrations.md`, `docs/backend/multi-tenant.md` §2.

1. `dotnet ef --version` ; absent → demander via `AskUserQuestion` avant de l'installer. `ConnectionStrings__DefaultConnection` défini (sinon EF vise `localhost`), valeur jamais affichée.
2. **Une seule** migration pour la feature : `dotnet ef migrations add <Nom> --project server/src/Infrastructure --startup-project server/src/API`.
3. Table d'organisation : `ENABLE` + `FORCE ROW LEVEL SECURITY` et policy `tenant_isolation` dans `Up()`, retrait dans `Down()`, sur le modèle de `server/src/Infrastructure/Migrations/20261226141906_AddRowLevelSecurityAndIndexes.cs`.
4. Relire `Up()`, `Down()` et `SentinelContextModelSnapshot.cs` : aucune dérive sans rapport.

## 3. Repository (si requête réutilisée ou projection dédiée)

Doc : `docs/backend/architecture.md` §10.

1. Étendre le repository de l'agrégat avant d'en créer un : `Domain/Repositories/I{Entité}Repository.cs` (`ICrudEntityWithIdRepository<T>`) + `Infrastructure/Repositories/{Entité}Repository.cs` (`CrudEntityWithIdRepository<T>`).
2. Nommage `GetOrDefault…Async` (`T?`), `Get…Async` (doit exister), `Exists…Async`, `List…Async` / `Search…Async` ; tracking via `SingleEntityQueryOptions<T>` / `QueryableQueryOptions`.
3. Projection : DTO recopié de l'entité → méthode générique `…<TModel>(…, Expression<Func<T, TModel>> projection, ct)` + `{Dto}.From{Entité}` ; agrégation → record `Domain/Repositories/{X}Rows.cs`.
4. Enregistrement manuel dans `server/src/Infrastructure/DependencyInjection.cs`.

## 4. Use case

Doc : `docs/backend/architecture.md` §3, §4, §6, §8, §9.

1. Dossier `server/src/Application/{Feature}/{UseCase}/`, feature nommée comme l'UI.
2. DTO dans la slice ; remonté à `Application/{Feature}/` s'il sert plusieurs slices.
3. `{Feature}{UseCase}Validator : IValidator` : `new ValidationErrors().Required(...).MaxLength(...).ToResult()` ; codes dans `Domain/Constants/ValidationCodes.cs`.
4. `{Feature}{UseCase}Service : IService`, constructeur primaire, `ExecuteAsync(..., CancellationToken)` → `Result` / `Result<T>` ; organisation via `ITenantContext` ; écritures par `IUnitOfWorkManager.NewUnitOfWork()` + `CommitAsync(ct)` ; erreurs dans `Domain/Constants/ErrorCodes.cs`.
5. Mutation : `IRealtimeNotifier.NotifyOrganizationAsync(...)` **après commit** ; audit via `IAuditLogService` si l'action est tracée. `RealtimeEmissionTests` l'exige pour tout service `Create/Update/Delete/Add/Upload…`.
6. DI automatique (`AddApplication()` scanne `IService` / `IValidator`) ; un autre collaborateur s'enregistre dans `Application/DependencyInjection.cs`.

## 5. Route

Doc : `docs/backend/architecture.md` §7, §8 ; `docs/backend/auth.md` pour clé API ou session.

1. `server/src/API/Controllers/{Feature}Controller.cs` : `BaseController`, `[Route("api/{feature}")]`, `[Authorize]` ; `[AuthorizeRoles(UserRole.Admin)]` si réservé, `[AllowApiKey]` seulement pour un accès machine.
2. Service injecté **par action** `[FromServices]`, retour `ToActionResult` / `ToCreatedResult` / `ToFileResult`. Aucune logique dans le controller.
3. Chaque code `validation.*` / `errors.*` et libellé dans `server/src/API/Resources/Locales/en-US.json` **et** `fr-FR.json`, même position.
4. Types front : `pnpm --prefix client generate:api` **seulement après accord** via `AskUserQuestion` (démarre l'API, applique les migrations et lance `DataSeeder` sur la base de dev partagée).

## 6. Ressource temps réel (si nouvelle)

Doc : `docs/backend/realtime.md`.

1. Constante dans `server/src/Domain/Constants/RealtimeResources.cs`, émise après commit (`new RealtimeEvent(RealtimeResources.X, id, RealtimeEvent.AffectedProjects(projectId))`).
2. `pnpm --prefix client generate:realtime` → `contract.gen.ts`, **committé** avec la constante.
3. `case REALTIME_RESOURCES.X` dans `resolveInvalidatedKeys` (`client/src/domains/realtime/constants.ts`), sinon `tsc` casse.
4. Si le `case` inclut `DASHBOARD_QUERY_KEY` : ajouter la ressource à `DashboardResources` dans `Application/Dashboard/DashboardInvalidatingNotifier.cs`.

## Vérifier

`dotnet build server/Sentinel.slnx -c Release` puis `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj`.

## Règles

- Logique métier complète ici ; seuils et score dans `Domain/TechHealth`, jamais recopiés au front.
- Table d'organisation = filtre EF **et** policy RLS ; oublier l'une des deux = fuite inter-tenant.
- Aucun SDK externe ni `HttpClient` dans `Application` : port `Domain/Abstractions` implémenté dans `Infrastructure`.
- Ne jamais rééditer une migration appliquée ; ne jamais renommer ni déplacer un type cible ou argument de job Hangfire (`docs/backend/jobs.md`).
- Codes et messages d'API en anglais. Aucun commentaire dans le code. Tests jamais écrits d'office → `write-tests`.
