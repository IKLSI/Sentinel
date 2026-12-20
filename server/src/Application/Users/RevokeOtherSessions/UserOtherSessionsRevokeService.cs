using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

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

        auditLog.LogForTenant(
            AuditAction.SessionRevoked,
            entityType: AuditEntityTypes.User,
            entityId: userId);

        return Result.NoContent();
    }
}
