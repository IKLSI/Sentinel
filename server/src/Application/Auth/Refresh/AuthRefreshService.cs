using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Auth.Refresh;

public class AuthRefreshService(
    IUserSessionRepository sessionRepository,
    IUnitOfWorkManager unitOfWorkManager,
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
            DateTime now = DateTime.UtcNow;

            UserSession? session = await sessionRepository.GetOrDefaultActiveByRefreshTokenHashAsync(tokenHash,
                now, cancellationToken);

            UserSession? supersededSession = session == null
                ? await sessionRepository.GetOrDefaultByPreviousRefreshTokenHashAsync(tokenHash, cancellationToken)
                : null;

            bool rotationUndelivered = supersededSession != null
                && SessionTokenIssuer.IsWithinRotationGrace(supersededSession, now);

            if (rotationUndelivered) session = supersededSession;

            if (session == null)
            {
                if (supersededSession != null) await RevokeOnReplayAsync(supersededSession, cancellationToken);
                refreshTokenStore.Clear();

                return Result<LoginResponse>.Unauthorized(ErrorCodes.AuthInvalidRefreshToken);
            }

            using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

            user = session.User;
            (newAccessToken, newRefreshToken) = rotationUndelivered
                ? sessionTokenIssuer.ReplaceUndelivered(session)
                : sessionTokenIssuer.Rotate(session);

            await unitOfWork.CommitAsync(cancellationToken);
        }

        refreshTokenStore.Write(newRefreshToken);

        auditLog.Log(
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

    private async Task RevokeOnReplayAsync(UserSession replayedSession, CancellationToken cancellationToken)
    {
        User replayUser = replayedSession.User;

        using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

        await sessionRepository.DeleteAllForUserAsync(replayUser.Id, cancellationToken);
        replayUser.RevokeSessions();

        await unitOfWork.CommitAsync(cancellationToken);

        cache.Remove(CacheKeys.AuthAccount(replayUser.Id));

        logger.LogWarning("Token replay detected for userId {UserId}", replayUser.Id);

        auditLog.Log(
            AuditAction.RefreshTokenReplayed,
            entityType: AuditEntityTypes.User,
            organizationId: replayUser.OrganizationId,
            userId: replayUser.Id,
            entityId: replayUser.Id);
    }
}
