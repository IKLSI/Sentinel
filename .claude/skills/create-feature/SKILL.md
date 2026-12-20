---
name: create-feature
description: Chef d'orchestre pour développer une fonctionnalité Sentinel de bout en bout (backend-first). Cadre le besoin puis enchaîne les skills back → front → tests → DoD → commit, avec un point d'arrêt après le back et après le front. Déclencher pour « développe la fonctionnalité X », « développe la gestion de X », « crée le CRUD de X », « feature complète X de bout en bout ».
---

# Create-feature — orchestrateur (backend-first)

Ce skill **ne code rien lui-même** : il cadre, vérifie l'existant, puis délègue aux skills spécialisés. Backend = logique métier complète, frontend = affichage et collecte. Ne déclencher que les étapes nécessaires.

**Règles de tout le déroulé** : aucun commentaire dans le code ; codes et messages d'API en anglais ; tests jamais écrits d'office (Étape 3) ; une doc déjà lue dans la session n'est pas relue par le skill suivant.

## Étape 0 — Une seule fiche de cadrage

D'abord **vérifier l'existant** : entités (`server/src/Domain/Entities/`), slices (`server/src/Application/{Feature}/`), domaines et écrans (`client/src/domains/`, `client/src/components/`).

Puis rédiger une fiche pré-remplie avec des valeurs déduites de la demande et du gabarit ci-dessous, et la faire valider en **un ou deux `AskUserQuestion`** (chaque question : « valider » ou corriger un point).

| Rubrique | Contenu |
| --- | --- |
| Périmètre | opérations (lister · créer · éditer · supprimer), back seul / front seul / bout en bout |
| Données | champ → requis, longueur, format, unicité, défaut ; index ; donnée d'organisation (filtre + RLS) ou globale |
| Suppression | définitive ou archivage, garde si référencée |
| Relations | FK vers `Project`, `User`, `Ticket`… |
| Droit | tous les membres ou `Admin` seulement (`UserRole`) |
| Temps réel | ressource existante de `RealtimeResources` ou nouvelle ; dashboard touché ou non |
| Écran | zone (`App` / `Admin`), page ou onglet du détail projet, actions, états |
| Enchaînement | s'arrêter après le back (défaut) ou enchaîner sur le front |

## Gabarit — copier Tickets fichier par fichier

- Back : `Domain/Entities/Ticket.cs`, `Infrastructure/Data/Configurations/TicketConfiguration.cs`, `Domain/Repositories/ITicketRepository.cs` + `Infrastructure/Repositories/TicketRepository.cs`, `Application/Tickets/{Grid,GetById,Create,Update,Delete}/`, `API/Controllers/TicketsController.cs`.
- Front : `client/src/domains/tickets/`, `client/src/routes/_authenticated/tickets/index.tsx`, `client/src/components/routes/App/Tickets/`, `client/src/components/features/Tickets/` (`TicketsTable`, `EditTicketModal`, `schemas.ts`, `hooks.ts`).
- Layout par défaut : liste paginée serveur + création et édition en modale.

## Étape 1 — Backend (dans cet ordre)

Lire `docs/backend/architecture.md` avant toute modif `.cs` ; chaque skill indique les autres fichiers de `docs/backend/`.

1. `create-entity` — toutes les entités de la feature, filtre de tenant compris.
2. `add-migration` — **une seule** migration, policy RLS pour toute table d'organisation.
3. `create-repository` — si une requête est réutilisée ou mérite une projection dédiée.
4. `create-use-case` — DTO + Validator + Service, notification après commit.
5. `create-route` — action(s) dans le controller.
6. **Locales en une passe** — `validation.*`, `errors.*` et libellés d'écran dans `server/src/API/Resources/Locales/en-US.json` **et** `fr-FR.json`.
7. **Temps réel** — si mutation sur une ressource nouvelle → `add-realtime-resource`.
8. **Vérifier** — `dotnet build server/Sentinel.slnx -c Release` puis `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj`.
9. **Contrat front** — `pnpm --prefix client generate:api` **seulement après accord** via `AskUserQuestion` : il démarre l'API, applique les migrations et lance `DataSeeder` sur la base de dev partagée.

**⏸ Point d'arrêt — fin du backend** (sauf si la fiche dit d'enchaîner). Annoncer en quelques lignes ce qui est livré (entité, endpoints, règles), proposer dans le même `AskUserQuestion` (multi-sélection) les cas de test **back** au format de l'Étape 3, puis **rendre la main**.

## Étape 2 — Frontend (dans cet ordre)

Lire `docs/frontend/architecture.md` et `docs/frontend/ui.md`, ouvrir `/style-guide` avant toute modif `.tsx`.

1. `create-domain` — types, query keys, queries, mutations, mapping temps réel.
2. `create-page` — route TanStack + composant-page + états.
3. `create-table` — si la feature liste des enregistrements.
4. `create-form` — si création ou édition.
5. **Vérifier** — `pnpm --prefix client check && pnpm --prefix client lint:dead` puis `pnpm --prefix client build && pnpm --prefix client test`.

Tableau et formulaire touchent des fichiers disjoints : une fois `create-domain` fait, ils peuvent partir en **deux sous-agents en parallèle**, chacun recevant la fiche de cadrage et les chemins de doc de son skill. Le back ne se parallélise pas (migration unique, `SentinelContext` partagé).

**⏸ Point d'arrêt — fin du front.** Annoncer ce qui est visible à l'écran, proposer les cas de test **front** restants, **rendre la main** sans écrire de test.

## Étape 3 — Tests, sur validation uniquement

Les cas déjà proposés aux points d'arrêt ne sont pas reproposés.

1. Proposer une ligne par cas, avec niveau et raison en trois mots :

```
- [unitaire]     Le validator refuse un titre de plus de 500 caractères — règle métier
- [intégration]  La RLS masque la ligne d'une autre organisation — isolation tenant
- [frontend]     Le tableau masque Supprimer pour un Developer — droit UI
```

2. Soumettre la liste via `AskUserQuestion` (multi-sélection).
3. **N'écrire que les cas cochés**, via `write-backend-tests` et `write-frontend-tests`. Aucun test bonus.

Critères : `docs/testing/backend.md` et `docs/testing/frontend.md` (logique → unitaire ; RLS, SQL réel → intégration ; pass-through → rien).

## Étape 4 — Clôture

1. `feature-dod` — dérouler la checklist, gates verts.
2. `commit` — commits gitmoji français groupés par contexte logique ; **aucun push sans demande explicite**.

## Principe

Le front consomme une API qui existe déjà : ne jamais démarrer une page dont l'endpoint et les types générés ne sont pas en place.
