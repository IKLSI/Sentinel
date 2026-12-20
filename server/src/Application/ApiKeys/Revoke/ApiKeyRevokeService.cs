using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.ApiKeys.Revoke;

public class ApiKeyRevokeService(
    IApiKeyRepository apiKeyRepository,
    ApiKeyPrincipalCache principalCache,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid apiKeyId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is null)
            return Result.Unauthorized();

        ApiKey? apiKey = await apiKeyRepository
            .GetOrDefaultActiveInOrganizationAsync(apiKeyId, organizationId, cancellationToken);

        if (apiKey == null)
            return Result.NotFound();

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            apiKey.IsRevoked = true;
            await unitOfWork.CommitAsync(cancellationToken);
        }

        principalCache.Invalidate(apiKey.KeyHash);

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.ApiKeys));

        auditLog.LogForTenant(
            AuditAction.ApiKeyRevoked,
            entityType: AuditEntityTypes.ApiKey,
            entityId: apiKeyId);

        return Result.NoContent();
    }
}
