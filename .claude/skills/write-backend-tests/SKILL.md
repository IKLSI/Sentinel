---
name: write-backend-tests
description: "Écrire des tests backend Sentinel (xunit.v3 + FluentAssertions) : unitaires sur InMemory ou d'intégration Postgres/Testcontainers (RLS, relationnel). Déclencher pour « teste le service X », « ajoute un test au validator X », « test d'intégration pour X »."
---

# Écrire les tests backend (.NET)

> Ne jamais se déclencher tout seul en fin de développement : tests jamais écrits d'office. Déroulé complet → `create-feature` Étape 3.

Contexte : lire `docs/testing/backend.md` (outillage, conventions, quand tester).

## Étape 1 — Proposer les cas

Une ligne par cas, niveau `[unitaire]` ou `[intégration]` + raison en trois mots, validée via `AskUserQuestion` (multi-sélection). N'écrire **que** les cas cochés.

- Validator, mapper, calcul de domaine, service avec logique → `[unitaire]`.
- RLS, requête SQL réelle, transaction, traduction LINQ incertaine → `[intégration]` (InMemory ne couvre ni la RLS ni le relationnel).
- Pass-through pur → pas de test.

## Étape 2 — Écrire

Partir du fichier voisin du même niveau et reprendre son style de nommage :

- Validator : `server/tests/Sentinel.Tests/Services/AuthLoginValidatorTests.cs`, `TicketCreateValidatorTests.cs` (`_sut`, `ValidateAsync_WhenX_ReturnsY`).
- Service sur InMemory : `Services/TicketUpdateServiceTests.cs` (`TestScope`, `FakeTenantContext`, `NoopRealtimeNotifier` dans `Helpers/`).
- Parseur : `Services/ManifestParserServiceTests.cs`.
- Intégration : `Integration/TicketRepositoryTests.cs`, `Integration/TenantIsolationTests.cs` (`[Collection(PostgresCollection.Name)]`, `_fixture.EnsureAvailable()` en tête, `PostgresScope`).

Correction de bug : le test reproduit le bug **avant** la correction. Aucun commentaire dans le code.

## Étape 3 — Lancer

```bash
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj
dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj -- --filter-class "Sentinel.Tests.Services.TicketCreateValidatorTests"
```

Sans Docker ni `SENTINEL_TEST_POSTGRES`, les tests d'intégration sont skippés en local (ils échouent en CI) : le signaler plutôt que conclure qu'ils passent.
