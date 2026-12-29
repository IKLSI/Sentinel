# Frontend — Architecture

Racine : `client/src/`. Alias `@/` → `src/`. `pnpm` uniquement. Feature de référence : `domains/tickets` + `components/routes/App/Tickets` + `components/features/Tickets`.

## 1. Arborescence

| Dossier | Rôle |
| --- | --- |
| `domains/<nom>/` | couche API et état, **zéro UI** (§2) |
| `components/routes/<Zone>/<Page>/` | pages (§3) |
| `components/features/<Feature>/` | composants métier partagés |
| `components/ui/{common,forms}/` | composants génériques |
| `components/layout/` | `AppLayout`, `Sidebar`, `PageContainer`, `SnackbarViewport`… |
| `routes/` | fichiers TanStack Router (file routing) |
| `configs/` | `apiClient.ts`, `session.ts`, `queryClient.ts`, `i18n.ts`, `translationsBackend.ts`, `realtime.ts`, `themes/` |
| `contexts/` | `AuthContext`, `ThemeContext`, `SidebarContext`, `SnackbarContext` |
| `hooks/` | hooks partagés : `useDeleteDialog`, `useGridControls`, `usePagination`, `useServerListing`… |
| `constants/`, `enums/`, `formatters/`, `helpers/`, `types/` | transverses |
| `tests/` | tous les tests (→ `docs/testing/frontend.md`) |

Entrée : `index.tsx` (rendu seul), providers dans `Entrypoint.tsx`.

## 2. `domains/`

- `queries.ts` : `use<Entité>Query` via `useGetQuery` (`domains/helpers.ts`).
- `mutations.ts` : `use<Verbe><Entité>Mutation` via `usePostMutation` / `usePutMutation` / `usePatchMutation` / `useDeleteMutation`, invalidation par `invalidateKeys([...])`.
- `constants.ts` : query keys. Le stale-time est global (`configs/queryClient.ts`) : la fraîcheur vient du temps réel (→ `docs/backend/realtime.md`).
- `types.ts`, `downloads.ts` (téléchargements de fichiers), `helpers.ts` si besoin.
- Listes paginées, cherchées et triées côté serveur : `hooks/useServerListing.ts` (`buildListParams`), jamais chargées en entier pour être filtrées côté front.

## 3. Pages et routes

- Page : `components/routes/<Zone>/<Page>/index.tsx`. Zones : `External` (public), `App` (`_authenticated`), `Admin` (`_admin`), `Error`, `Dev`.
- `routes/*.tsx` importe seulement la page et déclare ses search params ; leurs types vivent dans le `types.ts` de la page.
- `routes/_authenticated/` = zone protégée, `routes/_authenticated/_admin/` = zone admin.
- Un composant utilisé hors de sa page part dans `components/features/<Feature>/`.

## 4. Composants : un dossier par composant

1. PascalCase, **exports nommés uniquement**.
2. `index.tsx` ne contient que le composant (plus déclarations `lazy()`, `getRouteApi(...)`, `memo` / `displayName`). `ui/` et `layout/` suivent la même règle (`<Nom>/index.tsx`).
3. Sous-composants privés : `_components/<Nom>/index.tsx`, **un seul niveau**. Un sous-composant qui grossit devient un frère dans le même `_components/`.
4. Ce qu'un seul sous-composant utilise déménage avec lui ; ce qui est partagé reste dans le dossier parent.
5. N'exporter que ce qu'un autre fichier consomme (knip, `pnpm --prefix client lint:dead`).
6. Réutiliser `components/ui/{common,forms}` avant d'écrire un équivalent local. `common/` est groupé par famille (`modal/`, `table/`, `feedback/` = états vide/erreur/chargement et skeletons, le reste à la racine). Un composant n'y entre qu'avec 2 consommateurs ou plus.

## 5. Fichiers colocalisés

| Fichier | Contenu |
| --- | --- |
| `types.ts` | tous les types et interfaces (aucun dans un `.tsx`) |
| `constants.ts` | toute constante de premier niveau, même d'une ligne, objets `sx` compris ; `constants.tsx` si l'une porte du JSX, jamais les deux |
| `helpers.ts` | fonctions pures (`.tsx` si elles renvoient du JSX) |
| `formatters.ts` | fonctions qui produisent du texte affiché |
| `hooks.ts` | orchestration UI : état, navigation, snackbar |
| `service.ts` | composition de queries `domains/` sans état UI |
| `schemas.ts` | zod + `<Nom>FormValues` via `z.infer` |
| `routeGuards.ts` | gardes de route d'une feature |
| `styles.ts` | uniquement des `keyframes` |

Formulaires : `useForm({ resolver: zodResolver(schema) })`, pas de wrapper de formulaire partagé.

## 6. Transverses

- `configs/apiClient.ts` (axios) et `configs/session.ts` (token en mémoire) → `docs/backend/auth.md` §5.
- Notifications : `useSnackbar()` depuis `@/contexts/SnackbarContext` (`popSnackbar(message, severity?, action?)`, `closeSnackbar`), ou `useApiErrorSnackbar` / `useQueryErrorSnackbar` / `useUndoSnackbar`.
- Suppression annulable : `useDeleteDialog(…, { undoable: true })`. L'identifiant est masqué par `domains/pendingDeletions.ts`, filtré dans la query ; le DELETE part à la fin du délai, à la déconnexion ou au départ de la page (`SURVIVES_PAGE_LEAVE`, `fetch` keepalive).
- Erreur de rendu ou de chargement d'une route : `RouteErrorPage` (`defaultErrorComponent` du routeur).
- Imports triés par Biome (`organizeImports`).

## 7. i18n

- `const { t } = useTranslation()` (react-i18next). `useLanguage()` → `{ culture, setLanguage }`. `t: Translate` (`@/types/i18n`) quand passé en paramètre.
- Interpolation à accolades simples : `{var}` (`configs/i18n.ts`, instance créée par `createI18n`).
- Source unique : `server/src/API/Resources/Locales/{en-US,fr-FR}.json`. Aucune traduction en dur côté front ; une nouvelle clé va dans les deux fichiers.
- Cache : traductions mises en cache (`sentinel_translations:<langue>`) puis revalidées en arrière-plan. Sans cache, les fichiers de locales embarqués au build (un chunk lazy par langue, backend i18next maison `configs/translationsBackend.ts`, `configs/bundledTranslations.ts`) servent de repli en attendant l'API ou si elle est injoignable.

## 8. Fichiers générés : ne jamais éditer

| Fichier | Régénération |
| --- | --- |
| `routeTree.gen.ts` | Vite (TanStack Router) |
| `configs/api-routes.gen.ts`, `types/api.gen.ts` | `pnpm --prefix client generate:api` (API démarrée sur `localhost:5000`, demander avant) |
| `domains/realtime/contract.gen.ts` | `pnpm --prefix client generate:realtime`, à committer |

`openapi-typescript` est figé en v6 : les versions suivantes exigent une API compilateur absente de TypeScript 7.

## 9. Scripts

`client/scripts/` : `generate-api.mjs`, `generate-realtime.mjs`, `release.mjs` (`pnpm --prefix client release` : bump de `client/package.json`, tag et push sur la branche courante). Lint et format Biome couvrent `src` et `scripts`.
