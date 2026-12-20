# Tests backend

Projet unique : `server/tests/Sentinel.Tests`. Lancement : `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj`.

## 1. Outillage

xunit.v3 + FluentAssertions + Testcontainers (PostgreSQL) + EFCore.InMemory. Aucun seuil de couverture : la CI publie les rapports en artifacts seulement.

## 2. Quand tester, à quel niveau

Les tests ne sont jamais écrits d'office : les cas sont proposés via `AskUserQuestion`, seuls les cas retenus sont écrits (→ `CLAUDE.md` §"Qualité").

| Situation | Niveau | Emplacement |
| --- | --- | --- |
| Validator | Unitaire | `Services/{Nom}ValidatorTests.cs` |
| Service ou règle de domaine **avec logique** (calcul, branche, interprétation) | Unitaire, InMemory si besoin d'un contexte | `Services/` |
| Middleware, contrôleur de base | Unitaire | `Middleware/`, `Controllers/` |
| Résolution DI, settings, Data Protection, émission temps réel | Unitaire transverse | `Configuration/` |
| RLS, filtres de tenant, requête de repository, transaction, traduction SQL | Intégration (Postgres) | `Integration/`, `Data/` |
| Correction de bug | Test qui reproduit le bug avant la correction | — |
| Service pass-through (repository + mapping 1:1) | Pas de test | — |

InMemory ne couvre ni la RLS ni le relationnel : un flux qui en dépend se teste en intégration.

## 3. Intégration Postgres

- `Helpers/PostgresFixture.cs` lance `postgres:18-alpine` via Testcontainers, ou utilise `SENTINEL_TEST_POSTGRES` (chaîne de connexion d'une base jetable). Il migre et crée le rôle restreint `sentinel_app` pour tester la RLS.
- Classe d'intégration : `[Collection(PostgresCollection.Name)]`, fixture injectée par constructeur, `_fixture.EnsureAvailable()` en tête de chaque test.
- `EnsureAvailable()` skippe en local si Postgres manque, **échoue** si la variable `CI` est définie.
- Données : `PostgresScope` (`SeedAsync`, `NewOrganization`, `NewUser`, `NewTicket`…), contextes via `_fixture.CreateContext(tenant, systemScope)`.
- Référence : `Integration/TenantIsolationTests.cs`.

## 4. Helpers

`Helpers/` : `TestDbContextFactory.CreateInMemory(...)`, `FakeTenantContext`, `NoopRealtimeNotifier`, `TestLocalizer`, `ProjectGraphBuilder`, `RepositoryFiles`, `TestScope`.

## 5. Conventions

- Une classe `{Sujet}Tests` par sujet. Objet testé gardé en champ `_sut` quand il est partagé entre tests (ex. `AuthLoginValidatorTests`), sinon instancié dans le test.
- Nom : `Méthode_Condition_Résultat` (`ValidateAsync_WhenEmailIsEmpty_ReturnsInvalidWithFieldError`). Les tests d'intégration et une partie des unitaires sont nommés en français (`LesPolitiquesRls_MasquentLesCommentairesDesAutresOrganisations`) : suivre la langue du fichier voisin.
- Message d'assertion FluentAssertions en anglais (`.Should().Be(0, "the policies must close when no organization is set")`).
- Référence unitaire : `Services/AuthLoginValidatorTests.cs`.
- `TestContext.Current.CancellationToken` pour les appels asynchrones.
