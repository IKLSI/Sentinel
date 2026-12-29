using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Application.TechHealth.Scan;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Scanning.Trigger;

public class ProjectScanTriggerService(
    IProjectRepository projectRepository,
    IJobScheduler backgroundJobs,
    ProjectScanGate scanGate,
    ScanProgressTracker scanProgress,
    IAuditLogService auditLog,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid projectId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result.Unauthorized();

        bool belongs = await projectRepository
            .ExistsInOrganizationAsync(projectId, organizationId, cancellationToken);

        if (!belongs)
            return Result.NotFound(ErrorCodes.ProjectNotFound);

        ScanQueueing queueing = scanGate.Queue(projectId, ScanPriority.Individual);

        if (queueing != ScanQueueing.AlreadyPending)
            scanProgress.Report(projectId, organizationId, ScanStage.Queued);

        if (queueing == ScanQueueing.NewJob)
            backgroundJobs.Enqueue<ProjectScanService>(JobQueues.Scans, service => service.ScanProjectAsync(projectId,
                CancellationToken.None));

        auditLog.LogForTenant(
            AuditAction.ScanTriggered,
            entityType: AuditEntityTypes.Project,
            entityId: projectId);

        return Result.Accepted();
    }
}
