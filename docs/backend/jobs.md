# Backend — Jobs (Hangfire)

## 1. Ports et adaptateurs

- Planification via `IJobScheduler`, lecture via `IRecurringJobMonitor` (`Domain/Abstractions/`).
- Adaptateurs dans `Infrastructure/Jobs/` : `HangfireJobScheduler`, `HangfireRecurringJobMonitor`.
- `Application` ne référence `Hangfire.Core` que pour `[AutomaticRetry]` : choix assumé, une abstraction maison pour ce seul attribut coûtait plus cher qu'elle ne rapportait.

## 2. Corps des jobs

- Dans `Application/Jobs/` (`TechHealthScanJob`, `DataRetentionJob`, `SuppressionExpiryJob`, `RemediationRunJob`, `Send*EmailJob`…).
- Un job tourne hors requête : accès transverse via `using IDisposable elevation = systemScope.Enter();` (ex. `DataRetentionJob`, `RemediationRunJob`) → `docs/backend/multi-tenant.md` §2.

## 3. Jobs récurrents

- Déclarés dans `API/Extensions/WebApplicationExtensions.cs` (`recurringJobs.AddOrUpdate<TJob>(…)`).
- Identifiant pris dans `Domain/Constants/RecurringJobIds.cs`.

## 4. Noms de types persistés

**RÈGLE ABSOLUE** : Hangfire persiste le nom qualifié des types cibles et des arguments de job. Ne jamais renommer ni changer le namespace d'une classe de job, d'une cible ou d'un type d'argument.

- D'où `ProjectScanService`, cible des scans, resté seul dans `Application/TechHealth/Scan/`.

## 5. Persistance

Le storage Hangfire en base sert la survie au redémarrage, pas le partage entre nœuds (→ `docs/backend/domaine.md` §5).
