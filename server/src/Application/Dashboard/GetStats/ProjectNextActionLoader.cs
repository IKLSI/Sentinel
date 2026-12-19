using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Dashboard.GetStats;

public class ProjectNextActionLoader(
    IProjectRepository projectRepository,
    IDashboardRepository dashboardRepository,
    IVulnerabilitySuppressionRepository suppressionRepository)
{
    public async Task<IReadOnlyDictionary<Guid, NextActionDto?>> LoadAsync(Guid organizationId,
        IReadOnlyCollection<Guid> projectIds, CancellationToken cancellationToken)
    {
        if (projectIds.Count == 0) return new Dictionary<Guid, NextActionDto?>();

        DateTime now = DateTime.UtcNow;
        IReadOnlyList<Project> projects =
            await projectRepository.ListNextActionGraphsByIdsAsync(organizationId, projectIds, cancellationToken);
        IReadOnlyDictionary<Guid, IReadOnlySet<string>> suppressedKeysByProject = await suppressionRepository
            .ListActiveFindingKeysByProjectAsync(projects.Select(project => project.Id).ToList(), now,
                cancellationToken);
        IReadOnlyList<OpenTicketRow> unassignedCriticalTickets = await dashboardRepository
            .ListUnassignedCriticalTicketsAsync(organizationId, projectIds, cancellationToken);

        return Resolve(projects, unassignedCriticalTickets, RuntimeRowsOf(projects), suppressedKeysByProject,
            DateOnly.FromDateTime(now));
    }

    private static List<DashboardRuntimeRow> RuntimeRowsOf(IReadOnlyList<Project> projects) =>
        projects
            .SelectMany(project => project.Runtimes)
            .Select(runtime => new DashboardRuntimeRow(runtime.ProjectId, runtime.Name, runtime.Version,
                runtime.EolDate, runtime.IsEol, runtime.IsMinimumConstraint))
            .ToList();

    public static IReadOnlyDictionary<Guid, NextActionDto?> Resolve(IReadOnlyList<Project> projects,
        IReadOnlyList<OpenTicketRow> openTickets, IReadOnlyList<DashboardRuntimeRow> runtimes,
        IReadOnlyDictionary<Guid, IReadOnlySet<string>> suppressedKeysByProject, DateOnly today)
    {
        IReadOnlyList<RuntimeDeadline> deadlines = RuntimeDeadlineCalculator.Compute(runtimes, today);
        ILookup<Guid?, OpenTicketRow> ticketsByProject = openTickets.ToLookup(ticket => ticket.ProjectId);

        return projects.ToDictionary(
            project => project.Id,
            project => NextActionResolver.Resolve(project, ticketsByProject[project.Id].ToList(), deadlines,
                SuppressedVulnerabilities.IdsIn(project,
                    suppressedKeysByProject.GetValueOrDefault(project.Id) ?? new HashSet<string>())));
    }
}
