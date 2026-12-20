---
name: create-feature
description: "Chef d'orchestre pour développer une fonctionnalité Sentinel de bout en bout (backend-first) et la valider (Definition of Done). Cadre le besoin, enchaîne backend-feature → frontend-feature → write-tests → checklist de fin, avec un point d'arrêt après le back et après le front. Déclencher pour « développe la fonctionnalité X », « crée le CRUD de X », « feature complète X de bout en bout », « valide ma feature », « DoD », « ma feature est finie »."
---

# Create-feature — orchestrateur et Definition of Done

Ce skill **ne code rien lui-même** : il cadre, vérifie l'existant, délègue, puis valide. Backend = logique métier complète, frontend = affichage et collecte. Ne déclencher que les étapes nécessaires ; « valide ma feature » ou « DoD » → aller directement à l'Étape 4.

**Règles de tout le déroulé** : aucun commentaire dans le code ; codes et messages d'API en anglais ; tests jamais écrits d'office ; une doc déjà lue dans la session n'est pas relue.

## Étape 0 — Une seule fiche de cadrage

Vérifier l'existant : `server/src/Domain/Entities/`, `server/src/Application/{Feature}/`, `client/src/domains/`, `client/src/components/`. Puis rédiger une fiche pré-remplie (valeurs déduites de la demande et du gabarit Tickets) et la valider en **un ou deux `AskUserQuestion`**.

| Rubrique | Contenu |
| --- | --- |
| Périmètre | lister · créer · éditer · supprimer ; back seul / front seul / bout en bout |
| Données | champ → requis, longueur, format, unicité, défaut ; index ; donnée d'organisation (filtre + RLS) ou globale |
| Suppression | définitive ou archivage, garde si référencée |
| Relations | FK vers `Project`, `User`, `Ticket`… |
| Droit | tous les membres ou `Admin` seulement (`UserRole`) |
| Temps réel | ressource existante de `RealtimeResources` ou nouvelle ; dashboard touché ou non |
| Écran | zone (`App` / `Admin`), page ou onglet du détail projet, actions, états |
| Enchaînement | s'arrêter après le back (défaut) ou enchaîner sur le front |

## Étape 1 — Backend → skill `backend-feature`

Entités → **une seule** migration → repository si besoin → use case → route → locales en/fr → temps réel. Gates back verts. `generate:api` seulement après accord.

**⏸ Point d'arrêt.** Annoncer en quelques lignes ce qui est livré, proposer dans le même `AskUserQuestion` (multi-sélection) les cas de test **back** au format de `write-tests`, puis **rendre la main**.

## Étape 2 — Frontend → skill `frontend-feature`

Domaine → page → tableau et formulaire. Une fois le domaine fait, tableau et formulaire touchent des fichiers disjoints : ils peuvent partir en **deux sous-agents en parallèle**, chacun recevant la fiche et les chemins de doc. Le back ne se parallélise pas (migration unique, `SentinelContext` partagé).

**⏸ Point d'arrêt.** Annoncer ce qui est visible à l'écran, proposer les cas de test **front** restants, **rendre la main**.

## Étape 3 — Tests, sur validation uniquement → skill `write-tests`

Les cas déjà proposés aux points d'arrêt ne sont pas reproposés. N'écrire que les cas cochés.

## Étape 4 — Definition of Done

Ne garder que les sections concernées, puis rendre deux listes : **Vérifié par Claude** (case cochée avec le fichier ou la commande qui la prouve) et **À tester dans l'app** (regroupé par écran pour un seul passage).

**Données et multi-tenant**
- [ ] Toute table d'organisation a son filtre dans `SentinelContext.ApplyTenantQueryFilters` **et** sa policy RLS `ENABLE` + `FORCE`
- [ ] Organisation lue via `ITenantContext`, jamais depuis le corps de la requête
- [ ] Migration relue (`Up` et `Down`), aucune migration appliquée rééditée, snapshot sans dérive
- [ ] Aucun type cible ou argument de job Hangfire renommé ou déplacé

**Backend**
- [ ] Aucun seuil, poids ou statut recopié côté front
- [ ] Controller sans logique, `[FromServices]` par action, `AuthorizeRoles` quand l'action est réservée
- [ ] Chaque code `validation.*` / `errors.*` dans `en-US.json` **et** `fr-FR.json`
- [ ] Aucun SDK externe ni `HttpClient` dans `Application` ; `README.md` à jour si la config a changé

**Temps réel**
- [ ] Chaque mutation diffuse un `RealtimeEvent` après commit
- [ ] Ressource nouvelle : `contract.gen.ts` régénéré et committé, `case` dans `resolveInvalidatedKeys`, `DashboardInvalidatingNotifier` aligné
- [ ] Modifié dans un onglet → visible dans un second onglet sans recharger

**Écran**
- [ ] Conforme à `/style-guide`, MUI et thème uniquement, vérifié en thème clair **et** sombre
- [ ] États chargement, vide (distinct si filtres), erreur ; succès et échecs annoncés par snackbar, erreur traduite depuis le code d'API
- [ ] Soumission désactivée pendant l'envoi, un seul appel sur double clic ; modale rouverte = formulaire réinitialisé
- [ ] Libellés en anglais et en français, aucune chaîne en dur ; texte long, liste vide, 1000 lignes : rien ne déborde
- [ ] Action réservée Admin masquée pour un Developer **et** refusée par le back

**Code et gates**
- [ ] Aucun commentaire ; exports nommés ; types dans `types.ts`, constantes dans `constants.ts` ; aucun `*.gen.ts` édité à la main
- [ ] Gates verts, sortie montrée :
  - `dotnet build server/Sentinel.slnx -c Release`
  - `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj` (tests d'intégration skippés en local à signaler)
  - `pnpm --prefix client check && pnpm --prefix client lint:dead`
  - `pnpm --prefix client build && pnpm --prefix client test`

## Étape 5 — Commit

Commits gitmoji en français groupés par contexte logique (skill `FTEL:git:commit`). L'utilisateur travaille sur `main` dans ce projet ; **aucun push sans demande explicite**.

## Principe

Le front consomme une API qui existe déjà : ne jamais démarrer une page dont l'endpoint et les types générés ne sont pas en place.
