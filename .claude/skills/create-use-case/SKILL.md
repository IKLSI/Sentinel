---
name: create-use-case
description: "Créer un use case backend Sentinel (slice Application : Service + Validator + DTO, notification temps réel, audit). Déclencher pour « ajoute un use case », « crée le service X », « nouvelle action métier », « ajoute la logique de X »."
---

# Créer un use case (Application)

Contexte : lire `docs/backend/architecture.md` §3 « Use case », §4 « DTO », §6 « Validation », §8 « Erreurs et traductions » et §9 « Persistance ». Mutation : `docs/backend/realtime.md`. Job : `docs/backend/jobs.md`.

Périmètre : **couche Application uniquement**. L'endpoint se crée avec `create-route`.

Référence à copier : `server/src/Application/Tickets/Create/` (DTO, service, validator) ; suppression simple : `Application/Tickets/Delete/TicketDeleteService.cs` ; liste paginée : `Application/Tickets/Grid/`.

## Étapes

1. **Dossier** : `server/src/Application/{Feature}/{UseCase}/`, features nommées comme l'UI (`Projects`, `Scanning`, `Tickets`…).
2. **DTO** dans la slice (`CreateTicketDto.cs`) ; remonté à `Application/{Feature}/` s'il sert plusieurs slices (`TicketDto.cs`), `Application/Common/Contracts/` s'il est transverse.
3. **Validator** : `{Feature}{UseCase}Validator : IValidator`, `new ValidationErrors().Required(...).MaxLength(...).ToResult()` ; nouveaux codes dans `Domain/Constants/ValidationCodes.cs`, longueurs dans `FieldLengths.cs`.
4. **Service** : `{Feature}{UseCase}Service : IService`, constructeur primaire, `ExecuteAsync(..., CancellationToken)` → `Result` / `Result<T>`. Organisation et utilisateur via `ITenantContext` (`Result.Unauthorized()` s'ils manquent). Nouvelles erreurs dans `Domain/Constants/ErrorCodes.cs`.
5. **Mutation** : `IRealtimeNotifier.NotifyOrganizationAsync(...)` **après commit** (`RealtimeEvent` + `RealtimeResources`), audit via `IAuditLogService` si l'action est tracée. Nouvelle ressource → `add-realtime-resource`.
6. **DI** : rien à faire, `AddApplication()` scanne `IService` / `IValidator`. Un collaborateur hors de ces interfaces (ex. `TicketCreator`) s'enregistre dans `Application/DependencyInjection.cs`.

## Règles

- Logique métier **complète** ici ; seuils et règles de score restent dans `Domain/TechHealth`, jamais recopiés au front.
- Aucun SDK externe ni `HttpClient` dans `Application` : port `Domain/Abstractions` implémenté dans `Infrastructure`.
- `RealtimeEmissionTests` exige qu'un service `Create/Update/Delete/Add/Upload…` injecte **et** appelle le notifieur.
- Codes et messages d'API en anglais ; clés `validation.*` / `errors.*` ajoutées aux deux locales (`create-route`).
- Ne jamais renommer un type cible ou argument de job Hangfire. Aucun commentaire dans le code.

## Étape suivante

Exposer le use case → `create-route`. Tests : proposés seulement → `create-feature` Étape 3.
