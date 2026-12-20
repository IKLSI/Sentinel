using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.Search;

public class ProjectSearchService(
    IProjectRepository projectRepository,
    IDependencyRepository dependencyRepository,
    ITenantContext tenant,
    ProjectSearchValidator validator) : IService
{
    private const int MinDependencyTermLength = 2;
    private const int MaxDependencyMatches = 5000;
    private const int DisplayedMatchesPerProject = 3;

    public async Task<Result<List<ProjectSearchMatchDto>>> ExecuteAsync(ProjectSearchModel model,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<List<ProjectSearchMatchDto>>.Unauthorized();

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<List<ProjectSearchMatchDto>>.From(validationResult);

        string term = model.Q?.Trim() ?? string.Empty;

        Dictionary<Guid, List<DependencyMatchRow>> dependencyMatches = term.Length < MinDependencyTermLength
            ? []
            : (await dependencyRepository.SearchByNameAsync(organizationId, term, MaxDependencyMatches,
                cancellationToken))
            .GroupBy(row => row.ProjectId)
            .ToDictionary(group => group.Key, group => group.ToList());

        IReadOnlyList<Guid> projectIds = await projectRepository.ListIdsByHealthRankMatchingAsync(organizationId,
            term, dependencyMatches.Keys.ToList(), cancellationToken);

        return projectIds
            .Select(projectId => ToDto(projectId, dependencyMatches.GetValueOrDefault(projectId) ?? []))
            .ToList();
    }

    private static ProjectSearchMatchDto ToDto(Guid projectId, List<DependencyMatchRow> matches) => new()
    {
        ProjectId = projectId,
        DependencyMatchCount = matches.Count,
        Dependencies = matches
            .Take(DisplayedMatchesPerProject)
            .Select(match => new DependencyMatchDto
            {
                Name = match.Name,
                Version = match.Version,
                Status = match.Status.ToString()
            })
            .ToList()
    };
}
