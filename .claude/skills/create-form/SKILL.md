---
name: create-form
description: Créer un formulaire front Sentinel (react-hook-form + zod, champs components/ui/forms, modale FormModal, snackbars). Déclencher pour « crée le formulaire X », « ajoute la saisie de X », « modale de création / d'édition X ».
---

# Créer un formulaire (react-hook-form + zod)

Contexte : lire `docs/frontend/architecture.md` §5 « Fichiers colocalisés » (`schemas.ts`) et §6 « Transverses » (snackbars), puis `docs/frontend/ui.md` (champs, boutons).

Périmètre : **saisie et soumission**. La mutation existe dans le domaine (`create-domain`).

Références : modale simple `client/src/components/routes/Admin/Users/_components/InviteModal/index.tsx` + `client/src/components/features/Users/schemas.ts` ; création / édition partagées `client/src/components/features/Tickets/` (`schemas.ts`, `hooks.ts`, `TicketFormFields`, `EditTicketModal`).

## Étapes

1. **Schéma** : `schemas.ts` de la feature, `z.object(...)` + `export type {Nom}FormValues = z.infer<...>` ; messages = clés de locale (`"tickets.list.title_required"`). Variantes par `.extend` (cf. `createTicketSchema` / `editTicketSchema`).
2. **Formulaire** : `useForm<{Nom}FormValues>({ resolver: zodResolver(schema), defaultValues })`, aucune surcouche partagée.
3. **Champs** : `FormTextField`, `FormSelectField`, `PasswordTextField`, `FormField` (`components/ui/forms/`), `registration={register("champ")}`, `error={errors.champ}`, ids via `useId()`.
4. **Conteneur** : `FormModal` (`components/ui/common/modal/FormModal`) avec `pending`, libellés de soumission et d'annulation ; `reset(...)` à la fermeture.
5. **Soumission** : `mutation.mutate({ data }, { onSuccess, onError })` ; succès → `popSnackbar(t(...), "success")`, erreur → `useApiErrorSnackbar("{clé}.error")` qui traduit le code d'API.
6. **Orchestration** : état d'ouverture et appel de mutation partagés par plusieurs écrans → `hooks.ts` de la feature (cf. `useCreateTicketDialog`).
7. **Libellés** dans `en-US.json` **et** `fr-FR.json` (`server/src/API/Resources/Locales/`).

## Règles

- Le zod front ne fait que l'UX (requis, format) ; la règle métier et ses codes restent dans le validator back.
- Jamais de `<input>`, `<select>`, `<button>` natifs.
- Types dans `types.ts`, constantes dans `constants.ts`, exports nommés, aucun commentaire.
- Tests jamais écrits d'office → `create-feature` Étape 3.

## Étape suivante

Vérifier → `pnpm --prefix client check && pnpm --prefix client build`. Valider → `feature-dod`.
