---
name: write-tests
description: "Proposer puis écrire des tests Sentinel, backend (xunit.v3 + FluentAssertions, InMemory ou Postgres/Testcontainers) ou frontend (Vitest + React Testing Library). Déclencher pour « teste le service / validator X », « test d'intégration pour X », « teste le composant / hook X », « ajoute des tests pour X »."
---

# Tests (backend et frontend)

> Ne jamais se déclencher tout seul en fin de développement : les tests ne sont jamais écrits d'office.

Doc : `docs/testing/backend.md`, `docs/testing/frontend.md`.

## 1. Proposer les cas

Une ligne par cas, avec niveau et raison en trois mots, soumise via `AskUserQuestion` (multi-sélection). N'écrire **que** les cas cochés, aucun test bonus.

```
- [unitaire]     Le validator refuse un titre de plus de 500 caractères — règle métier
- [intégration]  La RLS masque la ligne d'une autre organisation — isolation tenant
- [frontend]     Le tableau masque Supprimer pour un Developer — droit UI
```

- `[unitaire]` : validator, mapper, calcul de domaine, service avec logique.
- `[intégration]` : RLS, requête SQL réelle, transaction, traduction LINQ incertaine (InMemory ne couvre ni la RLS ni le relationnel).
- `[frontend]` : helper ou formatter pur, search params, hook d'orchestration, rendu conditionnel (droit, état).
- Rien : pass-through pur, composant purement présentationnel, règle métier testée côté front.

## 2. Écrire — backend (`server/tests/Sentinel.Tests/`)

Partir du fichier voisin du même niveau et reprendre son style de nommage :

- Validator : `Services/AuthLoginValidatorTests.cs`, `Services/TicketCreateValidatorTests.cs` (`_sut`, `ValidateAsync_WhenX_ReturnsY`).
- Service sur InMemory : `Services/TicketUpdateServiceTests.cs` (`TestScope`, `FakeTenantContext`, `NoopRealtimeNotifier` dans `Helpers/`).
- Parseur : `Services/ManifestParserServiceTests.cs`.
- Intégration : `Integration/TicketRepositoryTests.cs`, `Integration/TenantIsolationTests.cs` (`[Collection(PostgresCollection.Name)]`, `_fixture.EnsureAvailable()` en tête, `PostgresScope`).

## 3. Écrire — frontend (`client/src/tests/**` uniquement)

- Miroir de `src/` (`tests/features/{feature}/`, `tests/hooks/`, `tests/domains/`) ; un test placé à côté du composant ne tourne jamais.
- `render`, `screen` depuis `@/tests/test-utils` (providers, i18n, routeur) ; `vi.mock` ciblé pour un module lourd chargé en `lazy`.
- Exemples : `tests/features/tickets/TicketFormFields.test.tsx`, `tests/features/tickets/filterParams.test.ts`, `tests/hooks/useServerListing.test.ts`, `tests/domains/realtime/resolveInvalidatedKeys.test.ts`.

## 4. Lancer

```bash
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj -- --filter-class "Sentinel.Tests.Services.TicketCreateValidatorTests"
pnpm --prefix client test src/tests/features/tickets/TicketFormFields.test.tsx
pnpm --prefix client test
```

Sans Docker ni `SENTINEL_TEST_POSTGRES`, les tests d'intégration sont skippés en local (ils échouent en CI) : le signaler plutôt que conclure qu'ils passent.

## Règles

- Correction de bug : le test reproduit le bug **avant** la correction.
- Aucun commentaire dans le code. Puis `pnpm --prefix client check && pnpm --prefix client lint:dead` si le front a bougé.
