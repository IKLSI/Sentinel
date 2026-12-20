using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.Badge;

public class ProjectBadgeEnableService(
    IProjectRepository projectRepository,
    IUnitOfWorkManager unitOfWorkManager,
    ITenantContext tenant) : IService
{
    public async Task<Result<ProjectBadgeDto>> ExecuteAsync(Guid projectId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<ProjectBadgeDto>.Unauthorized();

        Project? project = await projectRepository.GetOrDefaultInOrganizationAsync(projectId, organizationId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (project == null)
            return Result<ProjectBadgeDto>.NotFound(ErrorCodes.ProjectNotFound);

        if (project.BadgeToken == null)
        {
            using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();
            project.BadgeToken = ProjectBadgeTokenGenerator.Generate();
            await unitOfWork.CommitAsync(cancellationToken);
        }

        return Result<ProjectBadgeDto>.Success(new ProjectBadgeDto { Token = project.BadgeToken });
    }
}
