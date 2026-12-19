using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Audit;

public interface IAuditLogService
{
    void Log(
        AuditAction action,
        string entityType,
        Guid? organizationId = null,
        Guid? userId = null,
        Guid? entityId = null,
        string? jti = null);

    void LogForTenant(AuditAction action, string entityType, Guid? entityId = null);
}

public class AuditLogService(AuditLogQueue queue, ITenantContext tenant) : IAuditLogService
{
    public void Log(
        AuditAction action,
        string entityType,
        Guid? organizationId = null,
        Guid? userId = null,
        Guid? entityId = null,
        string? jti = null)
    {
        queue.Enqueue(new AuditLog
        {
            OrganizationId = organizationId,
            UserId = userId,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            Jti = jti,
            CreatedAt = DateTime.UtcNow
        });
    }

    public void LogForTenant(AuditAction action, string entityType, Guid? entityId = null) =>
        Log(action, entityType, tenant.OrganizationId, tenant.UserId, entityId, tenant.Jti);
}
