# Backend — Multi-tenant : deux barrières

`Organization` → `Project` → `Dependency` / `Runtime` / `Vulnerability`, plus `Ticket`. Rôles : `Admin`, `Developer`.

**RÈGLE ABSOLUE** : la RLS n'est jamais contournée. Aucun accès hors tenant sans `ISystemScope`.

## 1. Filtres EF

- `ITenantContext` (`Domain/Abstractions/ITenantContext.cs`) : `OrganizationId`, `UserId`, `Jti`.
- Filtres globaux posés par `SentinelContext.ApplyTenantQueryFilters` (`Infrastructure/Data/SentinelContext.cs`). Toute nouvelle entité possédée par une organisation y reçoit son filtre.

## 2. Row Level Security PostgreSQL

1. `Infrastructure/Data/TenantCommandInterceptor.cs` pose `set_config('app.current_org', …)` avant chaque commande :
   - requêtes LINQ / `FromSql` : préfixé dans la même commande (`CommandSource`), premier jeu de résultats sauté ;
   - écritures : aller-retour séparé, car Npgsql lit les lignes affectées par index d'instruction.
2. `TenantConnectionInterceptor`, `TenantTransactionInterceptor` et `TenantSessionState` suivent l'état de session de la connexion.
3. `ISystemScope.Enter()` (`Domain/Abstractions/ISystemScope.cs`, implémentation `Infrastructure/Data/SystemScope.cs`) bascule sur `system` hors requête : migrations, jobs, seed.
4. `API/Middleware/DatabaseConnectionScopeMiddleware.cs` garde la connexion ouverte si `Database:KeepConnectionOpenPerRequest` ; sinon le `set_config` ne survit pas d'une commande à l'autre. Placé après l'autorisation ; `[SkipConnectionScope]` sur toute action qui attend un service externe.
5. `API/Extensions/DatabaseRoleGuard.cs` refuse le démarrage hors Development si le rôle Postgres est superuser ou `BYPASSRLS` : la RLS serait silencieusement inopérante.
6. `ConnectionStrings__Migrations` (optionnel) : propriétaire du schéma distinct du rôle applicatif.

## 3. Tests

InMemory ne couvre ni la RLS ni le relationnel : tout changement de filtre, de policy ou d'intercepteur se teste en intégration (`server/tests/Sentinel.Tests/Integration/TenantIsolationTests.cs`) → `docs/testing/backend.md`.
