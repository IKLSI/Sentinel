---
name: feature-dod
description: Definition of Done de Sentinel — checklist de validation d'une feature avant de la considérer terminée (tenant/RLS, temps réel, locales, états d'écran, thème, gates). Déclencher pour « valide ma feature », « DoD », « ma feature est finie », « checklist de fin », « est-ce que c'est done ».
---

# Definition of Done — Sentinel

Checklist à dérouler **avant de considérer une feature terminée**. L'absence de tests automatisés ne bloque pas : ils sont proposés puis validés séparément (`create-feature` Étape 3).

**Avant de dérouler** : ne garder que les sections concernées (pas de table créée → section Données sautée, pas d'écran → section Écran sautée), puis rendre deux listes :

- **Vérifié par Claude** : prouvé dans le code ou par commande, case cochée avec le fichier ou la commande qui la prouve ;
- **À tester dans l'app** : le reste, regroupé par écran pour un seul passage.

## Données & multi-tenant (`docs/backend/multi-tenant.md`)

- [ ] Toute nouvelle table d'organisation a son filtre dans `SentinelContext.ApplyTenantQueryFilters` **et** sa policy RLS `ENABLE` + `FORCE` dans la migration
- [ ] Les services lisent l'organisation via `ITenantContext`, jamais depuis le corps de la requête
- [ ] Migration relue (`Up` et `Down`), aucune migration déjà appliquée rééditée, snapshot sans dérive
- [ ] Aucun type cible ou argument de job Hangfire renommé ou déplacé

## Backend (`docs/backend/architecture.md`)

- [ ] Logique métier complète côté back ; aucun seuil, poids ou statut recopié côté front
- [ ] Controller sans logique, service injecté par action `[FromServices]`, rôle exigé (`AuthorizeRoles`) quand l'action est réservée
- [ ] Codes et messages d'API en anglais ; chaque code `validation.*` / `errors.*` présent dans `en-US.json` **et** `fr-FR.json`
- [ ] Aucun SDK externe ni `HttpClient` ajouté dans `Application`
- [ ] `README.md` à jour si une variable d'environnement ou la config a changé

## Temps réel (`docs/backend/realtime.md`)

- [ ] Chaque mutation diffuse un `RealtimeEvent` **après commit**
- [ ] Ressource nouvelle : `contract.gen.ts` régénéré et committé, `case` ajouté dans `resolveInvalidatedKeys`, `DashboardInvalidatingNotifier` aligné si le dashboard est touché
- [ ] Les `onSuccess` front ne réinvalident pas ce que le mapping couvre ; modifié dans un onglet → visible dans un second onglet sans recharger

## Écran (`docs/frontend/architecture.md`, `docs/frontend/ui.md`)

- [ ] Composants et tokens conformes à `/style-guide` ; MUI et thème uniquement, aucun élément natif ni couleur en dur
- [ ] Vérifié en thème clair **et** sombre
- [ ] États pensés : chargement (skeleton), vide (`ListEmptyState` / `EmptyState`, distinct si filtres appliqués), erreur (`LoadErrorState` + snackbar)
- [ ] Succès et échecs annoncés par snackbar (`useSnackbar`, `useApiErrorSnackbar`), message d'erreur traduit depuis le code d'API
- [ ] Bouton de soumission désactivé pendant l'envoi, un seul appel API sur double clic ; modale rouverte = formulaire réinitialisé
- [ ] Tous les libellés traduits en anglais et en français, aucune chaîne en dur, termes cohérents avec l'existant
- [ ] Texte long, liste vide, liste à 1000 lignes : rien ne déborde
- [ ] Une action réservée Admin est masquée pour un Developer **et** refusée par le back

## Code

- [ ] Aucun commentaire dans le code ; exports nommés ; types dans `types.ts`, constantes dans `constants.ts`
- [ ] Aucun fichier `*.gen.ts` édité à la main ; `generate:api` relancé si le contrat d'API a changé
- [ ] Gates verts, sortie montrée :
  - `dotnet build server/Sentinel.slnx -c Release`
  - `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj` (tests d'intégration skippés en local à signaler)
  - `pnpm --prefix client check && pnpm --prefix client lint:dead`
  - `pnpm --prefix client build && pnpm --prefix client test`

## Étape suivante

Tout est coché → `commit` (sans push).
