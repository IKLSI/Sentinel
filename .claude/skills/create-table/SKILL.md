---
name: create-table
description: Créer ou retoucher un tableau front Sentinel (liste paginée serveur avec tri, recherche, filtres, actions de ligne, états vide/chargement ; VirtualTable pour une longue liste locale). Déclencher pour « crée un tableau X », « liste paginée de X », « ajoute une colonne », « modifie le tableau X ».
---

# Créer un tableau

Contexte : lire `docs/frontend/architecture.md` §4 « Composants » et `docs/frontend/ui.md` §3 « Règles ».

Périmètre : **liste et actions de ligne**. Le back expose une liste paginée (`Application/Tickets/Grid/` : `TicketGridModel`, `PagedResult<T>`, enum `{X}SortField`).

Références : liste serveur `client/src/components/features/Tickets/TicketsTable/` (+ `_components/TicketRow`, `constants.tsx`, `types.ts`) pilotée par `useTicketsListing` (`components/features/Tickets/hooks.ts`) ; longue liste virtualisée `client/src/components/features/Projects/FindingGrid/`.

## Étapes

1. **Listing** : hook de feature sur `useServerListing` (`client/src/hooks/useServerListing.ts` : pagination, tri, recherche débouncée, critères) qui alimente `use{X}Query(listParams)`.
2. **En-tête** : colonnes `SortableHeadColumn<{X}SortField | typeof ACTIONS_COLUMN_KEY>[]` rendues par `SortableHeadRow` ; clés de tri = enum miroir de `client/src/enums/index.ts`.
3. **Corps** : MUI `Table` / `TableBody`, une ligne par `_components/{X}Row/index.tsx` ; actions via `components/ui/common/table/RowActions`, colonne collante `stickyActionsColumn`.
4. **États** : `LoadingTableBody` / `TableSkeletonRows` au chargement, `ListEmptyState` à vide (message distinct si des filtres sont appliqués), `LoadErrorState` en erreur.
5. **Pagination et barre d'outils** : `components/ui/common/table/Pagination`, `ListPanel`, `ListToolbar`, `FilterBuilder` si filtres ; filtres dans l'URL via un `filterParams.ts` (cf. `Tickets/filterParams.ts`).
6. **Suppression** : `DeleteModal` + `useDeleteDialog`, ou `useUndoSnackbar` pour une annulation différée.
7. **Libellés** de colonnes et d'états dans `en-US.json` **et** `fr-FR.json`.

## Règles

- Tableau MUI stylé par le thème (`configs/themes/components/tables.ts`), jamais `Box component="td"`.
- Tri, filtre et pagination faits par le back ; le front ne trie ni ne filtre une page serveur.
- `sx` et colonnes fixes dans `constants.ts(x)`, types dans `types.ts`, exports nommés, aucun commentaire.
- Tests jamais écrits d'office → `create-feature` Étape 3.

## Étape suivante

Création / édition → `create-form`. Valider → `feature-dod`.
