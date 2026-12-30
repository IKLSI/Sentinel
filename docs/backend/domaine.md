# Backend — Règles métier

## 1. Score de santé

- Poids et seuils dans `Domain/TechHealth/HealthScoreCalculator.cs` (`GradeThresholds`, `Penalties`), modèle dans `HealthScoreModel.cs`.
- Exposés publiquement par `GET /api/public/scoring-model` (`API/Controllers/PublicScoringModelController.cs`), consommé par la landing.
- **Le front ne recopie aucun seuil** : il affiche ce que l'API renvoie.

## 2. Fin de vie des runtimes

- Statut EOL (`Unknown` / `Ok` / `Warn` / `Danger` / `Eol`, jours restants, progression) calculé par `Domain/TechHealth/RuntimeEolAssessment.cs` et livré dans `RuntimeDto` (`Application/Projects/ProjectDto.cs`).
- Source : endoflife.date via `IRuntimeLifecycleClient` (→ `docs/backend/architecture.md` §11).

## 3. Tickets

- Priorité, type et statut exposés en enums C# (PascalCase via `JsonStringEnumConverter`), identiques en lecture, écriture et OpenAPI. Les filtres en query string restent insensibles à la casse.
- Historique stocké en texte (`TicketHistory`, noms de champs dans `TicketHistoryFields`, `Domain/Entities/TicketHistory.cs`).
- Interprété par `Application/Tickets/TicketHistoryMapper.cs` en `Kind` typé avec valeurs typées, nom d'assigné résolu par `TicketDetailLoader`, y compris les anciennes lignes (statuts en minuscules).
- Le front n'interprète rien.

## 4. Déploiements

- Comparaison de deux refs du dépôt : configuration, migrations, runtimes, dépendances, notes de version. Aucun score de risque.
- Backend : `Application/Deployments/` (`Compare/`, `GetRefs/`, `ReleaseRepositoryLoader.cs`), contrôleur `DeploymentsController` (`api/tech-health/projects/{id:guid}/deployments`).
- Front : onglet « Déploiements » du détail projet (`client/src/components/routes/App/ProjectDetail`, `?tab=deployments&base=&head=`), composants dans `client/src/components/features/Deployments/`. En-tête unique (sélecteurs, badge « i » listant les analyses, verdict, chiffres clés), puis colonne principale (points à vérifier, dépendances) et colonne de notes de version, dans le scroll de page.

## 5. Mono-instance assumée

- Un seul process en prod. Rate limiting, `IMemoryCache` (état de compte auth, dashboard, clés API, flux externes) et diffusion SignalR sont in-process.
- La persistance en base (key ring Data Protection, storage Hangfire) sert la survie au redémarrage, pas le partage entre nœuds : ne pas la retirer, ne pas introduire de backplane.

## 6. Limites par organisation

- `Domain/Constants/OrganizationLimits.cs` : 500 projets, 30 corrections automatiques par mois calendaire (UTC), 500 Mo de pièces jointes.
- Quota de pièces jointes : somme des `ContentLength` vérifiée sous verrou de l'organisation (`LockForUpdateAsync`) dans `TicketUploadAttachmentService`.
- Compteur de corrections dans `Organization.RemediationQuotaMonth` / `RemediationQuotaUsed`, consommé atomiquement par `IOrganizationRepository.TryConsumeRemediationAsync`. Un run qui échoue reste décompté.

## 7. Corrections et mises à jour par Renovate

- `VulnerabilityRemediation.Kind` : `Vulnerabilities` (onglet Vulnérabilités) ou `Libraries` (onglet Dépendances). Une ligne et une branche par projet et par type, quota mensuel commun.
- Cibles dans `Domain/TechHealth/RemediationRules.cs`, chargées par `Application/Remediation/RemediationTargetLoader.cs`. `Libraries` prend toutes les mises à jour mineures des dépendances directes, plus les majeures cochées (`SelectedMajorUpdates`, clés `FindingKeys.ForDependency`).
- `pruneStaleBranches: false` dans `RenovateConfigBuilder` est obligatoire : les deux types partagent le préfixe `sentinel/`, et sans lui le run de l'un fermerait la merge request de l'autre.
