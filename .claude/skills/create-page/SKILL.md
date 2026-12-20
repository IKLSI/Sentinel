---
name: create-page
description: Créer une page front Sentinel (composant-page + route file-based TanStack Router, search params, états). Déclencher pour « crée la page X », « ajoute l'écran X », « nouvelle route front », « ajoute un onglet X ».
---

# Créer une page (route front)

Contexte : lire `docs/frontend/architecture.md` §3 « Pages et routes », §4 « Composants », §5 « Fichiers colocalisés » et §7 « i18n », puis `docs/frontend/ui.md` ; ouvrir `/style-guide` (`client/src/components/routes/Dev/StyleGuide`) avant tout composant.

Périmètre : **écran et route**. Tableau → `create-table`, formulaire → `create-form`.

Référence à copier : `client/src/routes/_authenticated/tickets/index.tsx` + `client/src/components/routes/App/Tickets/` (`index.tsx`, `types.ts`, `_components/CreateTicketModal`).

## Cadrage

Appelé par `create-feature`, la fiche de cadrage a tranché zone, actions et états : ne reposer que ce qu'elle laisse ouvert. Sinon, valider en un `AskUserQuestion` : objectif, action principale, volume de données (liste paginée ou non), états chargement / vide / erreur, réservé Admin ou non.

## Étapes

1. **Route** : `client/src/routes/{zone}/{page}.tsx` — `_authenticated/` (app), `_authenticated/_admin/` (Admin), racine (public). Elle importe la page, déclare `validateSearch` (type dans `types.ts` de la page) et un `loader` qui précharge via `prefetchIfAuthenticated(context, {x}QueryOptions(...))`. `routeTree.gen.ts` est généré.
2. **Page** : `client/src/components/routes/{App|Admin|External}/{Page}/index.tsx`, export nommé, `getRouteApi(...)` pour lire les search params, `PageContainer` en racine.
3. **États** : chargement (`ListSkeleton`, `LoadingTableBody`), vide (`ListEmptyState` / `EmptyState`), erreur (`LoadErrorState` + `useQueryErrorSnackbar`) — `components/ui/common/feedback/`.
4. **Sous-composants** : `_components/{Nom}/index.tsx`, un seul niveau ; ce qui sert hors de la page monte dans `components/features/{Feature}/`.
5. **Navigation** : entrée de menu dans `client/src/components/layout/Sidebar/constants.ts` si la page est de premier niveau.
6. **Libellés** : clés dans `server/src/API/Resources/Locales/en-US.json` **et** `fr-FR.json`.

## Règles

- MUI et thème uniquement, aucun élément natif ni CSS ad hoc ; vérifier en thème clair **et** sombre.
- Notifications via `useSnackbar()` / `useApiErrorSnackbar`, jamais d'`alert`.
- Aucun type dans un `.tsx`, constantes (y compris `sx`) dans `constants.ts`, exports nommés seulement ce qu'un autre fichier consomme (knip).
- Aucun seuil métier recopié côté front. Aucun commentaire dans le code.
- Tests jamais écrits d'office → `create-feature` Étape 3.

## Étape suivante

Liste → `create-table`. Saisie → `create-form`. Vérifier → `pnpm --prefix client check && pnpm --prefix client lint:dead`.
