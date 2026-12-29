# Backend — Migrations EF Core

## 1. Prérequis

1. `dotnet ef` n'est pas installé par défaut. Vérifier `dotnet ef --version` ; absent → demander avant `dotnet tool install --global dotnet-ef`.
2. `ConnectionStrings__DefaultConnection` doit être défini dans l'environnement, sinon EF retombe sur `localhost` alors que la base de dev est distante. Ne jamais afficher sa valeur.

## 2. Générer

Depuis la racine du dépôt :

```bash
dotnet ef migrations add <Nom> --project server/src/Infrastructure --startup-project server/src/API
```

## 3. Relire

- Lire la migration générée **et** le snapshot du modèle dans `server/src/Infrastructure/Migrations/`.
- Vérifier l'absence de dérive sans rapport avec la modification.
- Nouvelle table possédée par une organisation : policy RLS écrite en SQL dans la migration (cf. `AddRowLevelSecurityAndIndexes`) et filtre EF (→ `docs/backend/multi-tenant.md`).

## 4. Règles

1. **Ne jamais rééditer une migration déjà appliquée** : en ajouter une nouvelle.
2. Ne jamais renommer ni changer le namespace d'un type ciblé par Hangfire (→ `docs/backend/jobs.md` §5).
3. Pas d'index trigram (`gin_trgm_ops`) sur une table sous RLS : `ILIKE` n'est pas `LEAKPROOF`, PostgreSQL refuse donc l'index sous le rôle applicatif (vérifié par `EXPLAIN`).
4. Mapping dans `Infrastructure/Data/Configurations/{Entité}Configuration.cs`, pas dans `SentinelContext`.

## 5. Appliquer

- Les migrations sont appliquées au démarrage de l'API, puis `DataSeeder` tourne en Development (`Infrastructure/Data/DataSeeder.cs`).
- La base de dev est **partagée et distante** : ne pas démarrer l'API sans le dire à l'utilisateur.
- Vérifier : `dotnet build server/Sentinel.slnx -c Release`, puis les tests backend.
