# Backend — Authentification et tokens

## 1. Access token

- JWT émis par `Application/Security/TokenService.cs`. Secret `Jwt__Secret` (≥ 32 octets).
- Claim `sid` = identifiant de la `UserSession` (`Domain/Entities/UserSession.cs`), une ligne par connexion.

## 2. Refresh token

- 64 octets aléatoires, stocké en hash SHA256.
- Transporté par cookie HttpOnly : `IRefreshTokenStore` (`Domain/Abstractions/`) → `API/Services/RefreshTokenCookie.cs`.
- Le logout ne supprime que la session courante. La suspension d'un compte supprime toutes ses sessions.
- `UserSession` porte un jeton de concurrence `xmin` : de deux rotations simultanées, une seule réussit, l'autre reçoit un 409 sans que le cookie soit touché.
- Réponse de rotation perdue : un refresh token tourné depuis moins de 30 s (`UserSession.RefreshTokenRotatedAt`, `SessionTokenIssuer.IsWithinRotationGrace`) est réémis au lieu d'être traité comme un rejeu. Le token jamais reçu devient `PreviousRefreshTokenHash` et l'heure de rotation ne bouge pas : la fenêtre ne glisse pas et la détection de rejeu reste active ensuite.

## 3. Révocation et validation

- Révocation globale par `User.TokenVersion` : reset de mot de passe, suppression de compte, rejeu d'un refresh token déjà tourné, passé le délai de grâce (§2).
- Version et session vérifiées à chaque requête dans `ValidateAccountStateAsync` (`API/Extensions/ServiceCollectionExtensions.Security.cs`, logique dans `Application/Auth/AccountState/AccountSessionValidator.cs`), cachées 30 s (`Application/Security/UserSessionCache.cs`).

## 4. Secrets de dépôt et accès machine

- PAT de dépôt chiffrés par `Application/Security/TokenProtector.cs` (Data Protection). Key ring protégé par `DataProtection__CertBase64` et persisté en base.
- Accès machine : `API/Middleware/ApiKeyMiddleware.cs`, action marquée `[AllowApiKey]`. `GET projects/{id}` reste complet pour ce mode d'accès.

## 5. Côté front

- Access token **en mémoire uniquement** (`client/src/configs/session.ts`).
- `localStorage` ne garde que l'indicateur `session-active`, qui déclenche un `/auth/refresh` silencieux au chargement. Sa réponse porte le profil : pas de `/auth/me` en plus.
- `client/src/configs/apiClient.ts` : l'intercepteur 401 fait un seul refresh mis en file, uniquement pour les requêtes qui portaient un Bearer. Seul un 401 du refresh termine la session ; panne réseau, 5xx, 409 ou 429 rejettent la requête sans déconnecter. Logout : envoie la suppression différée en attente, vide le cache React Query et recharge.
- Au chargement, même règle : hors 401, `AuthContext` expose `restoreFailed` / `retryRestore` et `SessionPending` propose de réessayer.
- Retour après expiration : seul `PostLoginRedirect` navigue après connexion, vers `postLoginTarget()`.

## 6. Limitation des tentatives

- Connexion : 30 requêtes par 15 minutes et par IP, volontairement large (bureaux derrière une même IP) ; la protection par compte est assurée par `LoginAttemptTracker`.
- Rate limiting et verrouillage de connexion indexés par `Application/Security/ClientNetwork.cs` : IPv4 exacte, préfixe /64 en IPv6.
- `LoginAttemptTracker` : verrou de 15 minutes après 5 échecs par compte et par réseau, ou 50 échecs par compte tous réseaux confondus.
- Mot de passe oublié : la requête ne fait qu'enfiler `PasswordResetRequestJob`, qui cherche le compte. Ne jamais remettre cette recherche dans la requête : le temps de réponse révélerait l'existence du compte.

## 7. Token GitHub serveur

- `RepositoryHosts__GitHubToken` sert **uniquement** à lever le quota sur les dépôts **publics**.
- Sans token d'organisation, `GitHubRepositoryHost.ResolveTokenAsync` vérifie d'abord `private == false` (cache 10 min) avant de l'envoyer ; sinon la requête part anonyme.
- Ne jamais réintroduire de repli inconditionnel sur ce token.
