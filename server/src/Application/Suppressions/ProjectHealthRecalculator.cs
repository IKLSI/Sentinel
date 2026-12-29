using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Suppressions;

public class ProjectHealthRecalculator(
    IProjectRepository projectRepository,
    IVulnerabilitySuppressionRepository suppressionRepository)
{
    public async Task<HashSet<Guid>> SuppressedVulnerabilityIdsAsync(Guid projectId,
        IEnumerable<Dependency> dependencies, CancellationToken cancellationToken)
    {
        IReadOnlySet<string> suppressedKeys = await suppressionRepository
            .ListActiveFindingKeysAsync(projectId, DateTime.UtcNow, cancellationToken);

        return SuppressedVulnerabilities.IdsIn(dependencies, suppressedKeys);
    }

    public async Task RecalculateAsync(Guid organizationId, Guid projectId, CancellationToken cancellationToken)
    {
        Project? project = (await projectRepository.ListScoringGraphsByIdsAsync(organizationId, [projectId],
            cancellationToken)).FirstOrDefault();

        if (project == null) return;

        HashSet<Guid> suppressedIds = await SuppressedVulnerabilityIdsAsync(projectId, project.Dependencies,
            cancellationToken);

        await projectRepository.UpdateInventoryCountsAsync(projectId,
            ProjectInventoryCounts.Of(project.Dependencies, suppressedIds), cancellationToken);

        if (project.Coverage != ScanCoverage.Covered) return;

        int healthScore = HealthScoreCalculator.Calculate(project, v => suppressedIds.Contains(v.Id));

        await projectRepository.UpdateHealthAsync(projectId, healthScore, HealthScoreCalculator.ToGrade(healthScore),
            cancellationToken);
    }
}
