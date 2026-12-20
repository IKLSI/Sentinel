---
name: frontend-feature
description: "Créer ou modifier du front Sentinel : domaine (types, query keys, queries, mutations), page + route TanStack, tableau paginé serveur, formulaire react-hook-form + zod. Déclencher pour « branche l'API X dans React », « ajoute une query / mutation X », « crée la page X », « ajoute l'écran / l'onglet X », « crée un tableau X », « ajoute une colonne », « crée le formulaire X », « modale de création / d'édition X »."
---

# Frontend Sentinel (domaine → page → tableau → formulaire)

Ne dérouler que les étapes utiles, **dans cet ordre**. Avant toute modif `.tsx` : `docs/frontend/architecture.md`, `docs/frontend/ui.md`, et ouvrir `/style-guide` (`client/src/components/routes/Dev/StyleGuide`). Le back et `generate:api` sont déjà faits.

Gabarit à copier : Tickets — `client/src/domains/tickets/`, `client/src/routes/_authenticated/tickets/index.tsx`, `client/src/components/routes/App/Tickets/`, `client/src/components/features/Tickets/` (`TicketsTable`, `EditTicketModal`, `TicketFormFields`, `schemas.ts`, `hooks.ts`, `filterParams.ts`).

## 1. Domaine (`client/src/domains/{x}/`)

Doc : `docs/frontend/architecture.md` §2.

1. `types.ts` : alias des schémas générés (`components["schemas"]["XDto"]` depuis `@/types/api.gen`), jamais recopiés.
2. `constants.ts` : query keys hiérarchiques (`xKeys.all/lists/list/details/detail`).
3. `queries.ts` : `{x}QueryOptions` via `getQueryOptions` (réutilisé par le `loader`), `use{X}Query` par-dessus (`keepPreviousData` pour une liste).
4. `mutations.ts` : `use{Verbe}{X}Mutation` via `usePostMutation` / `usePutMutation` / `usePatchMutation` / `useDeleteMutation` ; `onSuccess` en `setQueryData` seulement, le temps réel invalide.
5. URLs via `ROUTES_API` (`@/configs/api-routes.gen`) ; enum exposé → miroir dans `client/src/enums/index.ts`.

## 2. Page et route

Doc : `docs/frontend/architecture.md` §3 à §5, §7.

1. Route `client/src/routes/{_authenticated | _authenticated/_admin | racine}/{page}.tsx` : importe la page, `validateSearch` (type dans le `types.ts` de la page), `loader` avec `prefetchIfAuthenticated`. `routeTree.gen.ts` est généré.
2. Page `client/src/components/routes/{App|Admin|External}/{Page}/index.tsx`, `getRouteApi(...)`, `PageContainer` en racine.
3. États : chargement (`ListSkeleton`, `LoadingTableBody`), vide (`ListEmptyState` / `EmptyState`), erreur (`LoadErrorState` + `useQueryErrorSnackbar`).
4. Sous-composants dans `_components/{Nom}/index.tsx`, un seul niveau ; ce qui sert hors de la page va dans `components/features/{Feature}/`. Menu : `components/layout/Sidebar/constants.ts`.

## 3. Tableau (si la feature liste des enregistrements)

Doc : `docs/frontend/architecture.md` §4, `docs/frontend/ui.md` §3.

1. Hook de feature sur `useServerListing` (`client/src/hooks/useServerListing.ts`) qui alimente `use{X}Query(listParams)`.
2. Colonnes `SortableHeadColumn<{X}SortField | typeof ACTIONS_COLUMN_KEY>[]` dans `constants.ts(x)`, rendues par `SortableHeadRow` ; une ligne par `_components/{X}Row`.
3. `RowActions`, `Pagination`, `ListPanel`, `ListToolbar`, `FilterBuilder` (`components/ui/common/table/`, `components/ui/forms/`) ; filtres dans l'URL via `filterParams.ts`.
4. Suppression : `DeleteModal` + `useDeleteDialog`, ou `useUndoSnackbar`. Longue liste locale : `VirtualTable` (cf. `components/features/Projects/FindingGrid/`).

## 4. Formulaire (si création ou édition)

Doc : `docs/frontend/architecture.md` §5, §6.

1. `schemas.ts` de la feature : `z.object(...)` + `export type {Nom}FormValues = z.infer<...>`, messages = clés de locale, variantes par `.extend`.
2. `useForm({ resolver: zodResolver(schema), defaultValues })` ; champs `FormTextField`, `FormSelectField`, `PasswordTextField`, `FormField` avec `registration={register(...)}` et `error={errors.x}`.
3. `FormModal` avec `pending` ; `reset(...)` à la fermeture. Succès → `popSnackbar(t(...), "success")`, erreur → `useApiErrorSnackbar("{clé}.error")`.
4. Ouverture et mutation partagées par plusieurs écrans → `hooks.ts` de la feature (cf. `useCreateTicketDialog`).

## 5. Libellés et vérification

1. Toutes les clés dans `server/src/API/Resources/Locales/en-US.json` **et** `fr-FR.json`, aucune chaîne en dur.
2. `pnpm --prefix client check && pnpm --prefix client lint:dead` puis `pnpm --prefix client build && pnpm --prefix client test`.

## Règles

- Le front affiche et collecte : aucun calcul métier (score, statut EOL, seuil) ; le zod ne fait que l'UX, la règle reste dans le validator back. Tri, filtre et pagination faits par le back.
- MUI et thème uniquement : jamais de `<input>`, `<select>`, `<button>` natifs ni `Box component="td"` ; vérifier en thème clair **et** sombre.
- `index.tsx` ne contient que son composant ; types dans `types.ts`, constantes (y compris `sx`) dans `constants.ts`, fonctions dans `helpers.ts` / `formatters.ts`, hooks dans `hooks.ts`.
- Exports nommés, seulement ce qu'un autre fichier consomme (knip). Alias `@/`, aucun `any`, aucun commentaire. Ne jamais éditer `*.gen.ts`.
- Tests jamais écrits d'office → `write-tests`.
