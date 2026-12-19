# CLAUDE.md — Sentinel (client)

Structure, règles UI (MUI, composants, thème) et nouvelle feature : skill `add-frontend-feature`.

**Fichiers générés, jamais édités à la main** : `routeTree.gen.ts`, `configs/api-routes.gen.ts` + types OpenAPI, `domains/realtime/contract.gen.ts`.

## Tests

- Frontend `client/src/tests` : Vitest + Testing Library, setup `tests/setup.ts`, helpers `tests/test-utils.tsx`. `test` de `vite.config.ts` limite `include` à `src/tests/**` — un test posé à côté du composant **n'est jamais exécuté**
