---
name: write-frontend-tests
description: Écrire des tests frontend Sentinel (Vitest + React Testing Library) sous client/src/tests. Déclencher pour « teste le composant X », « teste le hook X », « ajoute un test front pour X ».
---

# Écrire les tests frontend (React)

> Ne jamais se déclencher tout seul en fin de développement : tests jamais écrits d'office. Déroulé complet → `create-feature` Étape 3.

Contexte : lire `docs/testing/frontend.md` (outillage, `test-utils`, quand tester).

## Étape 1 — Proposer les cas

Une ligne par cas, niveau `[frontend]` + raison en trois mots, validée via `AskUserQuestion` (multi-sélection). N'écrire **que** les cas cochés.

- Mérite un test : helper ou formatter pur, parsing de search params, hook d'orchestration, rendu conditionnel d'un composant (droit, état).
- Pas de test : composant purement présentationnel, règle métier (elle se teste côté back).

## Étape 2 — Écrire

- **Emplacement** : `client/src/tests/**` uniquement, miroir de `src/` (`tests/features/{feature}/`, `tests/hooks/`, `tests/domains/`) ; un test placé à côté du composant ne tourne jamais.
- **Rendu** : `render`, `screen` depuis `@/tests/test-utils` (providers, i18n, routeur).
- **Exemples** : composant de formulaire `client/src/tests/features/tickets/TicketFormFields.test.tsx` ; search params `tests/features/tickets/filterParams.test.ts` ; hook `tests/hooks/useServerListing.test.ts` ; temps réel `tests/domains/realtime/resolveInvalidatedKeys.test.ts`.
- Aucun commentaire dans le code, exports nommés dans les fichiers de support.

## Étape 3 — Lancer

```bash
pnpm --prefix client test src/tests/features/tickets/TicketFormFields.test.tsx
pnpm --prefix client test
```

Puis `pnpm --prefix client check && pnpm --prefix client lint:dead`.
