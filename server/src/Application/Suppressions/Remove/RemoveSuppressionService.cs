using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Suppressions.Remove;

public class RemoveSuppressionService(
    IProjectRepository projectRepository,
    IVulnerabilitySuppressionRepository suppressionRepository,
    IUnitOfWorkManager unitOfWorkManager,
    ProjectHealthRecalculator healthRecalculator,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid projectId, Guid suppressionId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result.Unauthorized();

        bool projectExists = await projectRepository.ExistsInOrganizationAsync(projectId, organizationId,
            cancellationToken);

        if (!projectExists)
            return Result.NotFound(ErrorCodes.ProjectNotFound);

        VulnerabilitySuppression? suppression = await suppressionRepository.GetOrDefaultInProjectAsync(
            suppressionId, projectId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (suppression == null)
            return Result.NotFound(ErrorCodes.SuppressionNotFound);

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            suppressionRepository.Remove(suppression);
            await unitOfWork.CommitAsync(cancellationToken);
        }

        await healthRecalculator.RecalculateAsync(organizationId, projectId, cancellationToken);

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Project, projectId));

        auditLog.LogForTenant(
            AuditAction.VulnerabilitySuppressionRemoved,
            entityType: AuditEntityTypes.Project,
            entityId: projectId);

        return Result.NoContent();
    }
}
