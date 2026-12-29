# Tests frontend

Lancement : `pnpm --prefix client test` (`test:watch`, `test:coverage`).

## 1. Outillage

Vitest + React Testing Library + `@testing-library/user-event` + `@testing-library/jest-dom`, environnement jsdom. Setup : `client/src/tests/setup.ts`.

## 2. Emplacement

**RÈGLE ABSOLUE** : tests uniquement sous `client/src/tests/**` (`TEST_FILES` de `client/vite.config.ts`). Un test posé à côté du composant ne tourne jamais.

Arborescence miroir : `tests/components/`, `tests/features/<feature>/`, `tests/hooks/`, `tests/domains/`, `tests/configs/`, `tests/formatters/`, `tests/utils/`, `tests/constants/`.

## 3. Rendu

- Importer `render`, `screen`… depuis `@/tests/test-utils` : `render` fournit QueryClient, i18n, `AuthProvider`, `SnackbarProvider`, `ThemeProvider`.
- Les textes affichés sont les clés de traduction (`screen.findByText("dashboard.projects.title")`).
- Interactions via `userEvent` (`@testing-library/user-event`).

## 4. Mocks ciblés

- `vi.mock` seulement pour les modules lourds ou lazy qui rendent un test instable. Exemple : `tests/features/landing/ProductDemo.test.tsx` neutralise `ScoreTrendCard` et `VulnerabilityFlowCard` :
  ```ts
  vi.mock("@/components/features/Dashboard/ScoreTrendCard", () => ({
    ScoreTrendCard: () => null,
  }));
  ```
- Ne pas mocker ce que le test vérifie.
- `client/vite.config.ts` répartit les fichiers en deux projets Vitest : `isolated` pour ceux qui contiennent `vi.mock` ou `vi.mocked` (détection automatique), `shared` pour les autres, qui réutilisent le même worker (`isolate: false`). Un test de `shared` ne doit donc laisser aucun état derrière lui (singleton modifié, timer factice, variable globale) : le restaurer en `afterEach`.

## 5. Quand tester

Les cas sont proposés via `AskUserQuestion`, seuls les cas retenus sont écrits (→ `CLAUDE.md` §"Qualité").

| Cible | Test |
| --- | --- |
| Helper, formatter, hook partagé (`hooks/`) avec logique | Oui, unitaire |
| Composant avec comportement (filtres, états vide/erreur/chargement, interactions) | Oui |
| Mapping realtime → query keys | Oui (`tests/domains/realtime/`) |
| Composant de pur affichage sans branche | Non |
| Règle métier ou seuil | Non : il vit au backend |
