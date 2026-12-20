---
name: create-route
description: Créer ou modifier un endpoint dans un controller API Sentinel (action, autorisation, clés de locale). Déclencher pour « ajoute une route API », « expose l'endpoint X », « nouveau controller », « ajoute l'action X au controller ».
---

# Créer une route (API controller)

Contexte : lire `docs/backend/architecture.md` §7 « Contrôleurs » et §8 « Erreurs et traductions » ; accès machine ou session : `docs/backend/auth.md`.

Périmètre : **couche API uniquement**. Le use case existe déjà (`create-use-case`).

Référence à copier : `server/src/API/Controllers/TicketsController.cs` (`CreateTicket`, `GetTicket`, `UpdateTicket`, suppression réservée Admin).

## Étapes

1. **Controller** : `server/src/API/Controllers/{Feature}Controller.cs`, hérite de `BaseController`, `[Route("api/{feature}")]` + `[Authorize]`.
2. **Autorisation** : `[AuthorizeRoles(UserRole.Admin)]` pour une action réservée (`API/Attributes/AuthorizeRolesAttribute.cs`) ; `[AllowApiKey]` seulement pour un accès machine ; `[EnableRateLimiting(RateLimitPolicies.Export)]` pour un export.
3. **Action** : service injecté **par action** `[FromServices]`, jamais par le constructeur ; retour via `ToActionResult(result)`, `ToCreatedResult(result, nameof(Get…), new { id })` ou `ToFileResult(result)`.
4. **Locales** : chaque nouveau code `validation.*` / `errors.*` dans `server/src/API/Resources/Locales/en-US.json` **et** `fr-FR.json` (clés plates, même position). Ces fichiers servent aussi les libellés du front.
5. **Types front** : `pnpm --prefix client generate:api` régénère `configs/api-routes.gen.ts` et `types/api.gen.ts`. **Demander d'abord** via `AskUserQuestion` : la commande démarre l'API, applique les migrations et lance `DataSeeder` sur la base de dev partagée.
6. **Vérifier** : `dotnet build server/Sentinel.slnx -c Release` puis `dotnet run --project server/tests/Sentinel.Tests/Sentinel.Tests.csproj` (`DependencyInjectionTests`, `RealtimeEmissionTests` compris).

## Règles

- Aucune logique dans le controller.
- Erreurs : `ErrorHandlingMiddleware` écrit un `ApiErrorResponse`, pas de `ProblemDetails`.
- Messages et codes d'API en anglais ; le texte français vit dans `fr-FR.json`.
- Aucun commentaire dans le code.

## Étape suivante

Côté front → `create-domain`.
