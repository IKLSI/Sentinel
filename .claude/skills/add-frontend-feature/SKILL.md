---
name: add-frontend-feature
description: Add or change Sentinel frontend code (new feature, page, component, form, query/mutation, table). Carries the folder structure and the MUI/theme UI rules. Use before any UI work in client/.
---

Before any UI work, check `/style-guide` (dev only, `features/styleGuide/pages/StyleGuidePage`) for real tokens and patterns. `pnpm` only. Reference feature: `client/src/domains/tickets` + `client/src/features/tickets`.

## Structure (under `client/src`)

`domains/<name>/` = API/state layer, **zero UI**:
- `queries.ts`: `use<Entity>Query` via `useGetQuery` (`domains/helpers.ts`)
- `mutations.ts`: `use<Verb><Entity>Mutation` via `usePostMutation`/`usePatchMutation`/`useDeleteMutation`, invalidation with `invalidateKeys([...])`
- `constants.ts` (query keys; stale-time is global in `configs/queryClient.ts`, freshness comes from realtime), `types.ts`, `fetchers.ts`/`downloads.ts`

`features/<name>/` = UI:
- `pages/*.tsx`, `components/<ComponentName>/index.tsx` (one PascalCase folder per component)
- `schemas.ts`: zod + `<Name>FormValues` via `z.infer`, used with `useForm({ resolver: zodResolver(schema) })`; no shared form wrapper
- `routeGuards.ts`

Cross-cutting:
- `configs/apiClient.ts` (axios; 401 interceptor does a single queued refresh, only for requests that carried a Bearer), `configs/session.ts` (token in memory; logout clears the React Query cache and reloads)
- `contexts/` (Auth, I18n, Theme, Sidebar, Toast), `hooks/` (shared: `useDeleteDialog`, `useGridControls`, `usePagination`…)
- Reuse `components/ui/{common,forms}` before writing a local equivalent. `common/` is grouped by family (`modal/`, `table/`, `feedback/` = empty/error/loading states and skeletons, the rest at root); a component enters it only with 2+ consumers
- Alias `@/` → `src/`; TanStack file routing (`routes/_authenticated/` = protected area)
- Never edit generated files: `routeTree.gen.ts`, `configs/api-routes.gen.ts` + OpenAPI types, `domains/realtime/contract.gen.ts`

## UI rules: MUI + theme, no custom CSS

- Component styling lives in `configs/themes/index.ts` (button variants, fields, focus, read-only). `styles/global.css` keeps only `--*` tokens, global rules (scrollbar, selection, focus) and print
- Never native `<input>`/`<select>`/`<textarea>`/`<button>`, never `Box component="button"`. Fields: `components/ui/forms/` (`FormTextField`, `FormSelectField`, `PasswordTextField`, `FormField`, react-hook-form or controlled). Buttons: `Button` (`color="inherit"` = Cancel), `IconButton` (icon only), `ButtonBase` (custom design, never `all: "unset"`)
- Animations: `keyframes` from `styles/keyframes.ts`
- Uppercase labels: typography variants `label`/`cardTitle`/`monoLabel`/`monoCaption` from `configs/themes/typography.ts` via `sx={{ typography: "label" }}`; fonts via `var(--font-ui)`/`var(--font-mono)`, never hard-coded
- Tables: MUI `Table`/`TableHead`/`TableBody`/`TableRow hover`/`TableCell` (`size="small"` = compact rows), styled in `configs/themes/components/tables.ts`, never `Box component="td"`
- Card header: `components/ui/common/CardHeader`. Auth pages: `features/auth/components/AuthLayout` + `AuthShowcase`. Landing: colors from `LANDING_THEME` tokens (`features/landing/constants.ts`), transparencies with `color-mix`

## Finish

Tests go in `client/src/tests/**` only (Vitest include; a test next to the component never runs). Then run `pnpm --prefix client check && pnpm --prefix client lint:dead` and `pnpm --prefix client build && pnpm --prefix client test`.
