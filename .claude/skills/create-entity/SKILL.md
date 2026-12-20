---
name: create-entity
description: Créer ou modifier une entité .NET de Sentinel (classe Domain/Entities + configuration EF Core + filtre de tenant). Déclencher pour « crée l'entité X », « ajoute une table X », « nouvelle entité », « ajoute une propriété à X ».
---

# Créer une entité (.NET)

Contexte : lire `docs/backend/architecture.md` §9 « Persistance » et `docs/backend/multi-tenant.md` (filtres EF, RLS) avant d'écrire.

Périmètre : **modèle et mapping uniquement**. La migration se génère avec `add-migration`, l'accès aux données avec `create-repository` / `create-use-case`.

Référence à copier : `server/src/Domain/Entities/Ticket.cs` + `server/src/Infrastructure/Data/Configurations/TicketConfiguration.cs`.

## Étapes

1. **Entité** : `server/src/Domain/Entities/{Entité}.cs`, implémente `IEntityWithId` (`Domain/Abstractions/Persistence`), `Id = Guid.CreateVersion7()`. Enums de l'entité dans le même fichier, comme `TicketPriority` dans `Ticket.cs`.
2. **Tenant** : une donnée d'organisation porte `OrganizationId` (directement, ou via son parent comme `TicketComment` → `Ticket`).
3. **Configuration EF** : `server/src/Infrastructure/Data/Configurations/{Entité}Configuration.cs` (`IEntityTypeConfiguration<T>`, chargée par `ApplyConfigurationsFromAssembly`) : clés, longueurs (`Domain/Constants/FieldLengths.cs`), index, relations, conversions d'enum.
4. **Filtre de tenant** : ajouter `HasQueryFilter(e => BypassTenantFilter || e.OrganizationId == CurrentOrganizationId)` dans `SentinelContext.ApplyTenantQueryFilters` (`server/src/Infrastructure/Data/SentinelContext.cs`).
5. **Enum exposé à l'API** : miroir côté front dans `client/src/enums/index.ts` (`as const satisfies Record<string, …>`), à faire à l'étape front.

## Règles

- Aucun DTO dans `Domain` ; l'entité reste un modèle de domaine, la logique métier vit dans `Application` ou `Domain/TechHealth`.
- Table d'organisation = **deux barrières** : filtre EF (étape 4) **et** policy RLS posée dans la migration (`add-migration`). Oublier l'une des deux est une fuite inter-tenant.
- Ne jamais renommer ni déplacer un type cible ou argument de job Hangfire (`docs/backend/jobs.md`).
- Aucun commentaire dans le code.

## Étape suivante

Toutes les entités de la feature d'abord, puis **une seule** migration → `add-migration`. Requête réutilisée → `create-repository`, sinon → `create-use-case`.
