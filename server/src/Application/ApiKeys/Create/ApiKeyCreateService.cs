using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.ApiKeys.Create;

public class ApiKeyCreateService(
    IApiKeyRepository apiKeyRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    ApiKeyCreateValidator validator) : IService
{
    public async Task<Result<CreatedApiKeyDto>> ExecuteAsync(CreateApiKeyDto model, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid userId)
            return Result<CreatedApiKeyDto>.Unauthorized();

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<CreatedApiKeyDto>.From(validationResult);

        (string rawKey, string keyHash, string displayPrefix) = ApiKeyGenerator.Generate();

        ApiKey apiKey = new ApiKey
        {
            OrganizationId = organizationId,
            CreatedById = userId,
            Name = model.Name.Trim(),
            KeyHash = keyHash,
            Prefix = displayPrefix,
            ExpiresAt = DateTime.SpecifyKind(model.ExpiresAt!.Value, DateTimeKind.Utc),
        };

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            await apiKeyRepository.AddAsync(apiKey, cancellationToken);
            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.ApiKeys));

        auditLog.LogForTenant(
            AuditAction.ApiKeyCreated,
            entityType: AuditEntityTypes.ApiKey,
            entityId: apiKey.Id);

        return new CreatedApiKeyDto
        {
            Id = apiKey.Id,
            Name = apiKey.Name,
            Prefix = apiKey.Prefix,
            Key = rawKey,
            ExpiresAt = apiKey.ExpiresAt,
            CreatedAt = apiKey.CreatedAt,
        };
    }
}
