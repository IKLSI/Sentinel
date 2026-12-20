---
name: create-domain
description: Créer ou étendre un domaine front Sentinel (types, query keys, queries, mutations sous client/src/domains). Déclencher pour « ajoute le domaine X côté front », « branche l'API X dans React », « ajoute une query / mutation X ».
---

# Créer un domaine front (React)

Contexte : lire `docs/frontend/architecture.md` §2 « domains/ » (couche API, zéro UI) ; invalidation et temps réel : `docs/backend/realtime.md`.

Périmètre : **couche données uniquement**, aucun composant. L'API back existe et `pnpm --prefix client generate:api` a été lancé (après accord de l'utilisateur).

Référence à copier : `client/src/domains/tickets/` (`constants.ts`, `types.ts`, `queries.ts`, `mutations.ts`, `downloads.ts`).

## Étapes

1. **`types.ts`** : alias des schémas générés (`components["schemas"]["TicketDto"]` depuis `@/types/api.gen`), jamais de type recopié à la main.
2. **`constants.ts`** : fabrique de query keys hiérarchique (`ticketKeys.all/lists/list/details/detail`).
3. **`queries.ts`** : `{x}QueryOptions` via `getQueryOptions` (`@/domains/helpers`), réutilisable par le `loader` de la route ; `use{X}Query` par-dessus (`keepPreviousData` pour une liste paginée).
4. **`mutations.ts`** : `use{Verbe}{X}Mutation` via `usePostMutation` / `usePutMutation` / `usePatchMutation` / `useDeleteMutation` ; `onSuccess` en `setQueryData` pour l'affichage immédiat uniquement.
5. **Routes API** : toujours `ROUTES_API` (`@/configs/api-routes.gen`), jamais de chaîne `/api/...` en dur.
6. **Temps réel** : clés à rafraîchir mappées dans `client/src/domains/realtime/constants.ts` (`resolveInvalidatedKeys`). Nouvelle ressource → `add-realtime-resource`.
7. **Enum exposé** : miroir dans `client/src/enums/index.ts` (`as const satisfies Record<string, …>`).

## Règles

- Ne pas invalider dans `onSuccess` ce que le mapping temps réel couvre déjà : l'émetteur reçoit son propre événement.
- Stale-time global (`configs/queryClient.ts`), pas de réglage par query.
- Exports nommés, alias `@/`, aucun `any`, aucun commentaire. Ne jamais éditer `*.gen.ts`.
- Le front affiche et collecte : aucun calcul métier (score, statut EOL, seuil) dans un domaine.

## Étape suivante

Écran → `create-page`. Liste → `create-table`. Saisie → `create-form`.
