using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Auth.Logout;

public class AuthLogoutService(
    IUserSessionRepository sessionRepository,
    IAuditLogService auditLog,
    IRefreshTokenStore refreshTokenStore,
    ICurrentSessionProvider currentSession,
    IMemoryCache cache,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.UserId is not Guid userId || userId == Guid.Empty)
            return Result.Unauthorized();

        if (currentSession.SessionId is Guid sessionId)
        {
            await sessionRepository.DeleteForUserAsync(userId, [sessionId], cancellationToken);

            cache.Remove(CacheKeys.AuthSession(sessionId));
        }

        refreshTokenStore.Clear();

        auditLog.LogForTenant(
            AuditAction.Logout,
            entityType: AuditEntityTypes.User,
            entityId: userId);

        return Result.NoContent();
    }
}
