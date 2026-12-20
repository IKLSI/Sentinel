using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Application.Common.Contracts;
using Sentinel.Application.Scanning;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Jobs.TriggerTechHealthScan;

public class TechHealthScanTriggerService(
    DueProjectScanService dueProjectScanService,
    IAuditLogService auditLog,
    ITenantContext tenant) : IService
{
    public async Task<Result<ApiMessageResponse>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<ApiMessageResponse>.Unauthorized();

        await dueProjectScanService.ScheduleAllForOrganizationAsync(organizationId, cancellationToken);

        auditLog.LogForTenant(
            AuditAction.ScanTriggered,
            entityType: AuditEntityTypes.Organization,
            entityId: organizationId);

        return ApiMessageResponse.Create(SuccessCodes.JobTriggered);
    }
}
