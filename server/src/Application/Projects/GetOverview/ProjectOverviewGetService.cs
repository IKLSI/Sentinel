using Sentinel.Application.Common;
using Sentinel.Application.Dashboard.GetStats;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.GetOverview;

public class ProjectOverviewGetService(
    IProjectRepository projectRepository,
    ProjectDetailContextLoader detailContextLoader,
    ProjectNextActionLoader nextActionLoader,
    ITenantContext tenant) : IService
{
    public async Task<Result<ProjectOverviewDto>> ExecuteAsync(Guid projectId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<ProjectOverviewDto>.Unauthorized();

        Project? project = await projectRepository
            .GetOrDefaultInOrganizationWithVulnerableDependenciesAsync(projectId, organizationId, cancellationToken);

        if (project == null)
            return Result<ProjectOverviewDto>.NotFound(ErrorCodes.ProjectNotFound);

        ProjectOverviewDto overview =
            ProjectMapper.ToOverviewDto(project, await detailContextLoader.LoadAsync(project, cancellationToken));
        IReadOnlyDictionary<Guid, NextActionDto?> nextActions =
            await nextActionLoader.LoadAsync(organizationId, [project.Id], cancellationToken);
        overview.NextAction = nextActions.GetValueOrDefault(project.Id);

        return overview;
    }
}
