using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Projects.Import;

public class ProjectImportService(
    IProjectRepository projectRepository,
    IOrganizationRepository organizationRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    ProjectImportValidator validator) : IService
{
    public async Task<Result<List<ProjectDto>>> ExecuteAsync(ImportProjectsDto model,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<List<ProjectDto>>.Unauthorized();

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (organization == null)
            return Result<List<ProjectDto>>.NotFound();

        Result validationResult = await validator.ValidateAsync(model, organization.ToGitLabInstance().Host,
            cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<List<ProjectDto>>.From(validationResult);

        int existingProjects = await projectRepository.CountByOrganizationAsync(organizationId, cancellationToken);

        if (existingProjects + model.Projects.Count > OrganizationLimits.MaxProjects)
            return Result<List<ProjectDto>>.Error(ErrorCodes.ProjectLimitReached,
                new Dictionary<string, string> { ["maxProjects"] = OrganizationLimits.MaxProjects.ToString() });

        List<Project> projects = model.Projects
            .Select(project => ProjectFactory.Create(organizationId, project))
            .ToList();

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            await projectRepository.AddRangeAsync(projects, cancellationToken);
            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Projects));

        foreach (Project project in projects)
        {
            auditLog.LogForTenant(
                AuditAction.ProjectCreated,
                entityType: AuditEntityTypes.Project,
                entityId: project.Id);
        }

        return projects.Select(ProjectMapper.ToDto).ToList();
    }
}
