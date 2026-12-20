# Frontend — UI : MUI + thème, aucun CSS custom

## 1. Référence visuelle

Avant tout travail UI : consulter `/style-guide` (dev uniquement, route `client/src/routes/style-guide.tsx`, page `client/src/components/routes/Dev/StyleGuide`) pour les tokens et motifs réels. Le tenir à jour quand un motif change.

## 2. Thème

- Le style des composants vit dans `client/src/configs/themes/index.ts` et `configs/themes/components/` : variantes de boutons, champs, focus, lecture seule, tableaux (`components/tables.ts`).
- `client/src/styles/global.css` ne garde que les tokens `--*`, les règles globales (scrollbar, sélection, focus) et l'impression.

## 3. Règles

1. Jamais de `<input>`, `<select>`, `<textarea>`, `<button>` natifs, jamais `Box component="button"`.
2. Champs : `components/ui/forms/` (`FormTextField`, `FormSelectField`, `PasswordTextField`, `FormField`), avec react-hook-form ou contrôlés.
3. Boutons : `Button` (`color="inherit"` = Annuler), `IconButton` (icône seule), `ButtonBase` (design custom, jamais `all: "unset"`).
4. Animations : `keyframes` depuis `client/src/styles/keyframes.ts`.
5. Libellés en majuscules : variantes typographiques `label` / `cardTitle` / `monoLabel` / `monoCaption` (`configs/themes/typography.ts`) via `sx={{ typography: "label" }}`.
6. Polices via `var(--font-ui)` / `var(--font-mono)`, jamais en dur.
7. Tableaux : MUI `Table` / `TableHead` / `TableBody` / `TableRow hover` / `TableCell` (`size="small"` = lignes compactes), jamais `Box component="td"`.
8. Objets `sx` en `constants.ts` (→ `docs/frontend/architecture.md` §5).

## 4. Composants de référence

- En-tête de carte : `components/ui/common/CardHeader`.
- Pages d'auth : `components/features/Auth/AuthLayout` + `AuthShowcase`.
- Landing : couleurs depuis les tokens `LANDING_THEME` (`components/features/Landing/constants.ts`), transparences avec `color-mix`.
- États vide / erreur / chargement : `components/ui/common/feedback/`.
