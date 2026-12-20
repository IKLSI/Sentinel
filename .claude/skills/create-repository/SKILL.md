---
name: create-repository
description: Créer ou étendre un repository .NET de Sentinel (interface Domain/Repositories + implémentation Infrastructure). Déclencher pour « crée un repository X », « ajoute une requête réutilisable », « ajoute une méthode au repository X ».
---

# Créer un repository (.NET)

Contexte : lire `docs/backend/architecture.md` §10 « Conventions des repositories » et §9 « Persistance » (UnitOfWork).

Périmètre : **accès aux données uniquement**, aucune règle métier. Repository par agrégat : étendre l'existant avant d'en créer un.

Référence à copier : `server/src/Domain/Repositories/ITicketRepository.cs` + `server/src/Infrastructure/Repositories/TicketRepository.cs`.

## Étapes

1. **Interface** : `server/src/Domain/Repositories/I{Entité}Repository.cs`, hérite de `ICrudEntityWithIdRepository<T>` ; chaque méthode prend un `CancellationToken`.
2. **Projections** : DTO qui recopie l'entité → méthode générique `…<TModel>(…, Expression<Func<T, TModel>> projection, ct)` alimentée par `{Dto}.From{Entité}` (ex. `TicketDto.FromTicket`). Agrégation ou interprétation → record `Domain/Repositories/{X}Rows.cs` (ex. `TicketDetailRows.cs`).
3. **Implémentation** : `server/src/Infrastructure/Repositories/{Entité}Repository.cs`, hérite de `CrudEntityWithIdRepository<T>(context)`, requêtes via `Query(...)`, tri/pagination via `QueryableSortExtensions` / `ToPagedListAsync`.
4. **DI** : enregistrement **manuel** `services.AddScoped<I{Entité}Repository, {Entité}Repository>()` dans `server/src/Infrastructure/DependencyInjection.cs`.

## Règles

- Nommage : `GetOrDefault{By…}Async` → `T?`, `Get{By…}Async` exige l'existence, `Exists{By…}Async` → `bool`, `List…Async` / `Search…Async` pour les collections.
- Tracking via `SingleEntityQueryOptions<T>` ou `QueryableQueryOptions`, jamais un booléen ni un enum en paramètre.
- Écritures par `IUnitOfWorkManager.NewUnitOfWork()` + `CommitAsync(ct)` dans le service ; `ExecuteInTransactionAsync` purge le ChangeTracker.
- Filtrer explicitement sur `organizationId` quand la méthode le reçoit ; la RLS reste la seconde barrière.
- Aucun commentaire dans le code.

## Étape suivante

Consommer le repository → `create-use-case`.
