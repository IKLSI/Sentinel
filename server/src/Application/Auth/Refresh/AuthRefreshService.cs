using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Auth.Refresh;

public class AuthRefreshService(
    IUserSessionRepository sessionRepository,
    ICommitScopeFactory commitScopeFactory,
    TokenService tokenService,
    SessionTokenIssuer sessionTokenIssuer,
    ISystemScope systemScope,
    IAuditLogService auditLog,
    IRefreshTokenStore refreshTokenStore,
    IMemoryCache cache,
    ILogger<AuthRefreshService> logger) : IService
{
    public async Task<Result<LoginResponse>> ExecuteAsync(CancellationToken cancellationToken)
    {
        string? refreshToken = refreshTokenStore.Read();

        if (string.IsNullOrEmpty(refreshToken))
            return Result<LoginResponse>.Unauthorized(ErrorCodes.AuthInvalidRefreshToken);

        string tokenHash = tokenService.HashRefreshToken(refreshToken);

        User user;
        string newAccessToken;
        string newRefreshToken;

        using (systemScope.Enter())
        {
            UserSession? session = await sessionRepository.GetOrDefaultActiveByRefreshTokenHashAsync(tokenHash,
                DateTime.UtcNow, cancellationToken);

            if (session == null)
            {
                await RevokeOnReplayAsync(tokenHash, cancellationToken);
                refreshTokenStore.Clear();

                return Result<LoginResponse>.Unauthorized(ErrorCodes.AuthInvalidRefreshToken);
            }

            using ICommitScope commitScope = commitScopeFactory.Begin();

            user = session.User;
            (newAccessToken, newRefreshToken) = sessionTokenIssuer.Rotate(session);

            await commitScope.CommitAsync(cancellationToken);
        }

        refreshTokenStore.Write(newRefreshToken);

        await auditLog.LogAsync(
            AuditAction.TokenRefreshed,
            entityType: AuditEntityTypes.User,
            organizationId: user.OrganizationId,
            userId: user.Id,
            entityId: user.Id);

        return new LoginResponse
        {
            AccessToken = newAccessToken,
            User = UserProfileMapper.ToProfile(user)
        };
    }

    private async Task RevokeOnReplayAsync(string tokenHash, CancellationToken cancellationToken)
    {
        UserSession? replayedSession = await sessionRepository
            .GetOrDefaultByPreviousRefreshTokenHashAsync(tokenHash, cancellationToken);

        if (replayedSession == null) return;

        User replayUser = replayedSession.User;

        using ICommitScope commitScope = commitScopeFactory.Begin();

        await sessionRepository.DeleteAllForUserAsync(replayUser.Id, cancellationToken);
        replayUser.RevokeSessions();

        await commitScope.CommitAsync(cancellationToken);

        cache.Remove(CacheKeys.AuthAccount(replayUser.Id));

        logger.LogWarning("Token replay detected for userId {UserId}", replayUser.Id);

        await auditLog.LogAsync(
            AuditAction.RefreshTokenReplayed,
            entityType: AuditEntityTypes.User,
            organizationId: replayUser.OrganizationId,
            userId: replayUser.Id,
            entityId: replayUser.Id);
    }
}
