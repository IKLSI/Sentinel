using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.Update;

public class ProjectUpdateService(
    IProjectRepository projectRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    ProjectUpdateValidator validator) : IService
{
    public async Task<Result<ProjectScanSettingsDto>> ExecuteAsync(Guid projectId, UpdateProjectDto model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<ProjectScanSettingsDto>.From(validationResult);

        if (tenant.OrganizationId is not Guid organizationId)
            return Result<ProjectScanSettingsDto>.Unauthorized();

        Project? project = await projectRepository.GetOrDefaultInOrganizationAsync(projectId, organizationId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (project == null)
            return Result<ProjectScanSettingsDto>.NotFound(ErrorCodes.ProjectNotFound);

        ScanFrequency scanFrequency = Enum.Parse<ScanFrequency>(model.ScanFrequency, ignoreCase: true);

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            string? branch = string.IsNullOrWhiteSpace(model.Branch) ? null : model.Branch.Trim();
            string? rootPath = RepositoryScanPaths.NormalizeRootPath(model.RootPath);

            if (branch != project.Branch || rootPath != project.RootPath)
                project.LastScannedCommitSha = null;

            project.ScanFrequency = scanFrequency;
            project.Branch = branch;
            project.RootPath = rootPath;
            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Project, projectId));

        auditLog.LogForTenant(
            AuditAction.ProjectUpdated,
            entityType: AuditEntityTypes.Project,
            entityId: projectId);

        return new ProjectScanSettingsDto
        {
            ScanFrequency = project.ScanFrequency.ToString(),
            Branch = project.Branch,
            RootPath = project.RootPath
        };
    }
}
