---
name: add-migration
description: "Créer une migration EF Core dans Sentinel (colonne, table, index, policy RLS). Déclencher pour « crée une migration », « ajoute une colonne à X », « modifie le schéma », « la table X doit avoir… »."
---

# Ajouter une migration EF Core

Contexte : lire `docs/backend/migrations.md` (commande, règles) et `docs/backend/multi-tenant.md` §2 « Row Level Security PostgreSQL » si une table d'organisation est créée.

Périmètre : **génération et relecture de la migration**. L'entité et sa configuration existent déjà (`create-entity`).

## Étapes

1. **Prérequis** : `dotnet ef --version`. Absent → demander via `AskUserQuestion` avant `dotnet tool install --global dotnet-ef`.
2. **Connexion** : `ConnectionStrings__DefaultConnection` doit être défini, sinon EF retombe sur `localhost` alors que la base de dev est distante. Ne jamais afficher sa valeur.
3. **Générer**, une seule migration pour toute la feature, depuis la racine :
   ```bash
   dotnet ef migrations add <NomExplicite> --project server/src/Infrastructure --startup-project server/src/API
   ```
4. **Nouvelle table d'organisation** : ajouter dans `Up()` l'activation RLS et la policy `tenant_isolation`, en copiant `server/src/Infrastructure/Migrations/20261218094345_AddUserSessions.cs` (constantes `TenantTable` / `TenantPolicy`, `ENABLE` + `FORCE ROW LEVEL SECURITY`), et leur retrait dans `Down()`.
5. **Relire** `server/src/Infrastructure/Migrations/{timestamp}_{Nom}.cs` (`Up()` **et** `Down()`) et `SentinelContextModelSnapshot.cs` : aucune dérive sans rapport avec la feature.
6. **Vérifier** : `dotnet build server/Sentinel.slnx -c Release` puis `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj`.

## Règles

- Ne jamais rééditer une migration déjà appliquée : en ajouter une nouvelle.
- Les migrations s'appliquent au démarrage de l'API, `DataSeeder` tourne en Development : **ne pas démarrer l'API sans prévenir** (base de dev partagée).
- Ne jamais renommer un type cible ou argument de job Hangfire.
- Les tests d'intégration RLS (`server/tests/Sentinel.Tests/Integration/TenantIsolationTests.cs`) se proposent, ils ne s'écrivent pas d'office → `create-feature` Étape 3.

## Étape suivante

Requête réutilisée → `create-repository`, sinon → `create-use-case`.
