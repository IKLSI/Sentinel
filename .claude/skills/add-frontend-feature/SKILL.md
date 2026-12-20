---
name: add-frontend-feature
description: Add or change Sentinel frontend code (new feature, page, component, form, query/mutation, table). Carries the folder structure and the MUI/theme UI rules. Use before any UI work in client/.
---

Before any UI work, check `/style-guide` (dev only, `components/routes/Dev/StyleGuide`) for real tokens and patterns. `pnpm` only. Reference feature: `client/src/domains/tickets` + `client/src/components/routes/App/Tickets` + `client/src/components/features/Tickets`.

## Structure (under `client/src`)

`domains/<name>/` = API/state layer, **zero UI**:
- `queries.ts`: `use<Entity>Query` via `useGetQuery` (`domains/helpers.ts`)
- `mutations.ts`: `use<Verb><Entity>Mutation` via `usePostMutation`/`usePatchMutation`/`useDeleteMutation`, invalidation with `invalidateKeys([...])`
- `constants.ts` (query keys; stale-time is global in `configs/queryClient.ts`, freshness comes from realtime), `types.ts`, `fetchers.ts`/`downloads.ts`

UI, PascalCase folders, named exports only:
- Pages: `components/routes/<Zone>/<Page>/index.tsx`, zones `External` (public), `App` (`_authenticated`), `Admin` (`_admin`), `Error`, `Dev`. `routes/*.tsx` (TanStack) only imports the page and declares its search params (their types live in the page's `types.ts`)
- Shared business components: `components/features/<Feature>/<Component>/index.tsx`, plus `schemas.ts`, `helpers.ts`, `hooks.ts`, `routeGuards.ts`. Anything used outside its page moves here
- Private sub-components: `_components/<Name>/index.tsx`, **one level only**; a sub-component that grows becomes a sibling in the same `_components/`
- One component per folder: `index.tsx` holds only that component (plus `lazy()` declarations, `getRouteApi(...)`, `memo`/`displayName`). `ui/` and `layout/` components are folders too (`<Name>/index.tsx`)
- Colocated files, ASK style: `types.ts` (no type or interface in a `.tsx`), `constants.ts` (every top-level constant, even one line, `sx` objects included; `constants.tsx` if one holds JSX, never both), `helpers.ts` (pure functions; `.tsx` if they return JSX), `formatters.ts` (functions producing displayed text), `hooks.ts` (UI orchestration: state, navigation, snackbar), `service.ts` (composition of `domains/` queries with no UI state). `styles.ts` only for `keyframes`
- A secondary component goes to `_components/<Name>/index.tsx`; what only one sub-component uses moves with it, shared items stay in the parent folder. Export only what another file consumes (knip)
- `schemas.ts`: zod + `<Name>FormValues` via `z.infer`, used with `useForm({ resolver: zodResolver(schema) })`; no shared form wrapper

Cross-cutting:
- `configs/apiClient.ts` (axios; 401 interceptor does a single queued refresh, only for requests that carried a Bearer), `configs/session.ts` (token in memory; logout clears the React Query cache and reloads)
- Entry: `index.tsx` (render only), providers in `Entrypoint.tsx`
- `contexts/` (Auth, Theme, Sidebar, Snackbar), `hooks/` (shared: `useDeleteDialog`, `useGridControls`, `usePagination`…)
- Notifications: `useSnackbar()` from `@/contexts/SnackbarContext` (`popSnackbar(message, severity?, action?)`, `closeSnackbar`), or `useApiErrorSnackbar`/`useQueryErrorSnackbar`/`useUndoSnackbar`
- i18n: `const { t } = useTranslation()` (react-i18next), `useLanguage()` → `{ culture, setLanguage }`, `t: Translate` (`@/types/i18n`) when passed as a parameter. Interpolation with single braces `{var}`. Instance from `createI18n` (`configs/i18n.ts`); tests get i18n through `@/tests/test-utils`
- Imports sorted by Biome (`organizeImports`)
- Reuse `components/ui/{common,forms}` before writing a local equivalent. `common/` is grouped by family (`modal/`, `table/`, `feedback/` = empty/error/loading states and skeletons, the rest at root); a component enters it only with 2+ consumers
- Alias `@/` → `src/`; TanStack file routing (`routes/_authenticated/` = protected area)
- Never edit generated files: `routeTree.gen.ts`, `configs/api-routes.gen.ts` + OpenAPI types, `domains/realtime/contract.gen.ts`

## UI rules: MUI + theme, no custom CSS

- Component styling lives in `configs/themes/index.ts` (button variants, fields, focus, read-only). `styles/global.css` keeps only `--*` tokens, global rules (scrollbar, selection, focus) and print
- Never native `<input>`/`<select>`/`<textarea>`/`<button>`, never `Box component="button"`. Fields: `components/ui/forms/` (`FormTextField`, `FormSelectField`, `PasswordTextField`, `FormField`, react-hook-form or controlled). Buttons: `Button` (`color="inherit"` = Cancel), `IconButton` (icon only), `ButtonBase` (custom design, never `all: "unset"`)
- Animations: `keyframes` from `styles/keyframes.ts`
- Uppercase labels: typography variants `label`/`cardTitle`/`monoLabel`/`monoCaption` from `configs/themes/typography.ts` via `sx={{ typography: "label" }}`; fonts via `var(--font-ui)`/`var(--font-mono)`, never hard-coded
- Tables: MUI `Table`/`TableHead`/`TableBody`/`TableRow hover`/`TableCell` (`size="small"` = compact rows), styled in `configs/themes/components/tables.ts`, never `Box component="td"`
- Card header: `components/ui/common/CardHeader`. Auth pages: `components/features/Auth/AuthLayout` + `AuthShowcase`. Landing: colors from `LANDING_THEME` tokens (`components/features/Landing/constants.ts`), transparencies with `color-mix`

## Finish

Tests go in `client/src/tests/**` only (Vitest include; a test next to the component never runs). Then run `pnpm --prefix client check && pnpm --prefix client lint:dead` and `pnpm --prefix client build && pnpm --prefix client test`.
