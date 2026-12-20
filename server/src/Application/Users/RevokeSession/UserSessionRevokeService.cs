using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.RevokeSession;

public class UserSessionRevokeService(
    IUserSessionRepository sessionRepository,
    IAuditLogService auditLog,
    IMemoryCache cache,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid sessionId, CancellationToken cancellationToken)
    {
        if (tenant.UserId is not Guid userId)
            return Result.Unauthorized();

        int deleted = await sessionRepository.DeleteForUserAsync(userId, [sessionId], cancellationToken);

        if (deleted == 0)
            return Result.NotFound(ErrorCodes.UserSessionNotFound);

        cache.Remove(CacheKeys.AuthSession(sessionId));

        auditLog.LogForTenant(
            AuditAction.SessionRevoked,
            entityType: AuditEntityTypes.User,
            entityId: userId);

        return Result.NoContent();
    }
}
