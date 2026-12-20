---
name: add-realtime-resource
description: Ajouter ou modifier une ressource temps réel SignalR dans Sentinel (constante C#, contrat généré, mapping des query keys, cache dashboard). Déclencher pour « rafraîchis X en temps réel », « ajoute une ressource realtime X », « la liste X ne se met pas à jour chez les autres ».
---

# Ajouter une ressource temps réel

Contexte : lire `docs/backend/realtime.md` (hub, diffusion après commit, contrat généré, émetteur).

Périmètre : **diffusion et invalidation**. Le service mutant existe (`create-use-case`).

Référence à copier : ressource `Tickets` / `Ticket` de bout en bout — `server/src/Domain/Constants/RealtimeResources.cs`, `Application/Tickets/TicketCreator.cs` (`CreatedEvent`), `client/src/domains/realtime/constants.ts`.

## Étapes

1. **Constante C#** : `server/src/Domain/Constants/RealtimeResources.cs` (valeur camelCase). `RealtimeConstants.cs` ne bouge que pour le hub lui-même.
2. **Émission** : dans le service, **après commit**, `realtimeNotifier.NotifyOrganizationAsync(organizationId, new RealtimeEvent(RealtimeResources.X, id, RealtimeEvent.AffectedProjects(projectId)))`.
3. **Contrat** : `pnpm --prefix client generate:realtime` (aucun backend requis) → `client/src/domains/realtime/contract.gen.ts`, jamais édité à la main.
4. **Mapping front** : nouveau `case REALTIME_RESOURCES.X` dans `resolveInvalidatedKeys` (`client/src/domains/realtime/constants.ts`) avec les query keys du domaine ; sans lui `tsc` casse sur le `switch` exhaustif.
5. **Dashboard** : si le `case` inclut `DASHBOARD_QUERY_KEY`, ajouter la ressource à `DashboardResources` dans `server/src/Application/Dashboard/DashboardInvalidatingNotifier.cs` ; les deux listes restent alignées, jamais d'invalidation manuelle de `DashboardCache` dans un service.
6. **Vérifier** : `dotnet build server/Sentinel.slnx -c Release`, tests backend (`RealtimeEmissionTests`), `pnpm --prefix client build && pnpm --prefix client test`.

## Règles

- Ne pas exclure l'émetteur : c'est son propre événement qui le rafraîchit ; les `onSuccess` front font seulement `setQueryData`.
- Mono-instance assumée : pas de backplane.
- **Committer `contract.gen.ts`** avec la constante C#, sinon la CI échoue.
- Aucun commentaire dans le code.

## Étape suivante

Proposer, sans l'écrire, le cas `[frontend]` dans `client/src/tests/domains/realtime/resolveInvalidatedKeys.test.ts` → `write-frontend-tests`. Puis `commit`.
