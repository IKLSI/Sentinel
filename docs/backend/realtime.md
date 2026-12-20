# Backend — Temps réel (SignalR)

## 1. Flux

1. Hub `API/Realtime/SentinelHub.cs`, chemin `RealtimeConstants.HubPath` (`/hubs/sync`), un groupe par organisation.
2. Un service mutant diffuse un `RealtimeEvent` via `IRealtimeNotifier` (`Domain/Abstractions/IRealtimeNotifier.cs`) **après commit**, jamais avant.
3. Le front invalide les query keys mappées dans `client/src/domains/realtime/constants.ts`.

## 2. Contrat généré

- Source de vérité : `server/src/Domain/Constants/RealtimeConstants.cs` et `RealtimeResources.cs`.
- `pnpm --prefix client generate:realtime` (aucun backend requis) régénère `client/src/domains/realtime/contract.gen.ts`, **à committer**. La CI échoue si le contrat est désynchronisé.
- Ajouter une ressource sans mapper ses query keys casse `tsc` sur le `switch` exhaustif de `resolveInvalidatedKeys`.

## 3. Émetteur non exclu

- L'émetteur reçoit son propre événement (pas d'exclusion par `ConnectionId`) : c'est ce qui rafraîchit l'auteur.
- Les `onSuccess` des mutations n'invalident pas les clés déjà couvertes par le mapping serveur : `setQueryData` seulement, pour l'affichage immédiat.
- Ne pas exclure l'émetteur. Hub coupé : la resynchronisation à la reconnexion rattrape.

## 4. Cache du dashboard

- `DashboardCache` (`Application/Dashboard/DashboardCache.cs`) est invalidé par `Application/Dashboard/DashboardInvalidatingNotifier.cs`, décorateur d'`IRealtimeNotifier`, pour les ressources que le front mappe sur `DASHBOARD_QUERY_KEY` (projets, tickets, activité, utilisateurs).
- Ne pas l'invalider à la main dans les services. Garder les deux listes alignées.

## 5. Sécurité

JWT en query string au handshake (`?access_token=`) : masquer ce paramètre dans les logs du reverse-proxy en prod.
