using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Users.RevokeOtherSessions;

public class UserOtherSessionsRevokeService(
    IUserSessionRepository sessionRepository,
    ICurrentSessionProvider currentSession,
    IAuditLogService auditLog,
    IMemoryCache cache,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.UserId is not Guid userId || currentSession.SessionId is not Guid currentSessionId)
            return Result.Unauthorized();

        IReadOnlyList<UserSessionRow> sessions =
            await sessionRepository.ListActiveByUserAsync(userId, DateTime.UtcNow, cancellationToken);
        List<Guid> otherIds = sessions.Select(session => session.Id).Where(id => id != currentSessionId).ToList();

        if (otherIds.Count == 0)
            return Result.NoContent();

        await sessionRepository.DeleteForUserAsync(userId, otherIds, cancellationToken);

        foreach (Guid sessionId in otherIds)
            cache.Remove(CacheKeys.AuthSession(sessionId));

        await auditLog.LogAsync(
            AuditAction.SessionRevoked,
            entityType: AuditEntityTypes.User,
            organizationId: tenant.OrganizationId,
            userId: userId,
            entityId: userId,
            jti: tenant.Jti);

        return Result.NoContent();
    }
}
