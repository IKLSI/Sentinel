using Sentinel.Application.Common;
using Sentinel.Application.Scanning;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Git;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.RepositoryOptions;

public class ProjectRepositoryOptionsService(
    IProjectRepository projectRepository,
    IOrganizationRepository organizationRepository,
    IRepositoryHostClient repositoryHostClient,
    TokenProtector tokenProtector,
    ITenantContext tenant) : IService
{
    public async Task<Result<ProjectRepositoryOptionsDto>> ExecuteAsync(Guid projectId, string? branch,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<ProjectRepositoryOptionsDto>.Unauthorized();

        Project? project = await projectRepository.GetOrDefaultInOrganizationAsync(projectId, organizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (project == null)
            return Result<ProjectRepositoryOptionsDto>.NotFound(ErrorCodes.ProjectNotFound);

        if (!RepositoryLocation.TryParse(project.RepositoryUrl, out RepositoryLocation location))
            return new ProjectRepositoryOptionsDto();

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);
        RepositoryAccess access = RepositoryAccessFactory.For(project, organization, tokenProtector);

        RepositoryBranchListing? branches = await repositoryHostClient.ListBranchesAsync(location.Host,
            location.Owner, location.Repository, access, cancellationToken);

        if (branches == null)
            return new ProjectRepositoryOptionsDto();

        string? selectedBranch = string.IsNullOrWhiteSpace(branch) ? branches.DefaultBranch : branch.Trim();
        string? commitSha = await repositoryHostClient.GetHeadCommitAsync(location.Host, location.Owner,
            location.Repository, access, selectedBranch, cancellationToken);

        RepositoryFileListing files = commitSha == null
            ? new RepositoryFileListing([], false)
            : await repositoryHostClient.ListFilesAsync(location.Host, location.Owner, location.Repository, access,
                commitSha, cancellationToken);

        return new ProjectRepositoryOptionsDto
        {
            DefaultBranch = branches.DefaultBranch,
            Branches = [.. branches.Branches.Order(StringComparer.OrdinalIgnoreCase)],
            Directories = RepositoryScanPaths.ProjectDirectories(files.Files
                .Where(file => ManifestParserService.IsManifest(file.Name))
                .Select(file => file.Path)),
            Available = true,
            Truncated = branches.Truncated || files.Truncated
        };
    }
}
