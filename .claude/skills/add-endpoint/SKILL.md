---
name: add-endpoint
description: Add a backend API endpoint to Sentinel as a vertical slice (service, validator, DTO, controller action, locale keys, test). Use when asked to create a new endpoint or use case.
---

Reference slice: `server/src/Application/Tickets/Create/` + `TicketsController.CreateTicket`. Read both before writing.

1. DTO in the slice folder `server/src/Application/{Feature}/{UseCase}/` (request/response records). No DTO in `Domain`.
2. `{Nom}Validator : IValidator` — fluent `new ValidationErrors().Required(...).MaxLength(...)`, end with `errors.ToResult()`. New codes in `server/src/Domain/Constants/ValidationCodes.cs`.
3. `{Nom}Service : IService` — primary-constructor DI, `ExecuteAsync`, returns `Result` / `Result<T>`. Scope data through `ITenantContext`. Mutation: call `IRealtimeNotifier` **after commit**. Writes through `ICommitScopeFactory`.
4. Controller action in `server/src/API/Controllers/`: service injected per action with `[FromServices]`, return via `ToActionResult(result)`. `[AllowApiKey]` only for machine access.
5. Locale keys in **both** `server/src/API/Resources/Locales/en-US.json` and `fr-FR.json` (`validation.*` for each new code, `errors.*` for new error codes), same position in both files. API messages/codes in English; fr-FR holds the French text.
6. Test `server/tests/Sentinel.Tests/Services/{Nom}ValidatorTests.cs`, modeled on `AuthLoginValidatorTests.cs` (xunit.v3 + FluentAssertions, names `ValidateAsync_WhenX_ReturnsY`, `_sut` field).
7. Realtime resource touched (`Domain/Constants/Realtime{Constants,Resources}.cs`): `pnpm --prefix client generate:realtime`, map query keys in `client/src/domains/realtime/constants.ts`, commit `contract.gen.ts`.
8. `pnpm --prefix client generate:api` only after asking the user: it starts the API, applies migrations and runs `DataSeeder` on the shared dev database.
9. Run the gates concerned (CLAUDE.md, "Commandes et vérifications").

No manual DI registration: `ServiceCollectionExtensions.Services.cs` scans `IService`/`IValidator` types by reflection.
