using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Remediation;

public class RemediationTargetLoader(
    IProjectRepository projectRepository,
    IVulnerabilitySuppressionRepository suppressionRepository)
{
    public Task<(Project Project, IReadOnlyList<RemediationTarget> Targets)?> LoadOrDefaultAsync(Guid projectId,
        Guid organizationId, RemediationKind kind, IReadOnlyCollection<string> selectedMajorUpdates,
        CancellationToken cancellationToken) =>
        kind == RemediationKind.Libraries
            ? LoadLibraryUpdatesAsync(projectId, organizationId, selectedMajorUpdates, cancellationToken)
            : LoadVulnerabilityFixesAsync(projectId, organizationId, cancellationToken);

    private async Task<(Project Project, IReadOnlyList<RemediationTarget> Targets)?> LoadLibraryUpdatesAsync(
        Guid projectId, Guid organizationId, IReadOnlyCollection<string> selectedMajorUpdates,
        CancellationToken cancellationToken)
    {
        Project? project = await projectRepository.GetOrDefaultInOrganizationWithHealthDetailsAsync(projectId,
            organizationId, cancellationToken);

        if (project == null) return null;

        return (project, RemediationRules.SelectedLibraryUpdates(project.Dependencies, selectedMajorUpdates));
    }

    private async Task<(Project Project, IReadOnlyList<RemediationTarget> Targets)?> LoadVulnerabilityFixesAsync(
        Guid projectId, Guid organizationId, CancellationToken cancellationToken)
    {
        Project? project = await projectRepository.GetOrDefaultInOrganizationWithVulnerableDependenciesAsync(
            projectId, organizationId, cancellationToken);

        if (project == null) return null;

        IReadOnlySet<string> suppressedKeys =
            await suppressionRepository.ListActiveFindingKeysAsync(projectId, DateTime.UtcNow, cancellationToken);

        return (project,
            RemediationRules.TargetsFor(RemediationRules.RemediableFindings(project.Dependencies, suppressedKeys)));
    }
}
