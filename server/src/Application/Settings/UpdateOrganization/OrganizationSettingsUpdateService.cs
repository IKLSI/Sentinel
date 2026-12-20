using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Settings.UpdateOrganization;

public class OrganizationSettingsUpdateService(
    IOrganizationRepository organizationRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    OrganizationSettingsUpdateValidator validator) : IService
{
    public async Task<Result<OrganizationSettingsDto>> ExecuteAsync(UpdateOrganizationSettingsDto model,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<OrganizationSettingsDto>.Unauthorized();

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (organization == null)
            return Result<OrganizationSettingsDto>.NotFound();

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<OrganizationSettingsDto>.From(validationResult);

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            organization.Name = model.Name.Trim();
            organization.SecurityAlertsEnabled = model.SecurityAlertsEnabled;
            organization.AlertMinSeverity = model.AlertMinSeverity;
            organization.UpdatedAt = DateTime.UtcNow;

            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Organization));

        auditLog.LogForTenant(
            AuditAction.OrganizationUpdated,
            entityType: AuditEntityTypes.Organization,
            entityId: organizationId);

        return OrganizationSettingsMapper.ToDto(organization);
    }
}
