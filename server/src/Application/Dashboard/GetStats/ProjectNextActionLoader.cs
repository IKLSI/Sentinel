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
        IReadOnlyList<OpenTicketRow> openTickets =
            await dashboardRepository.GetOpenTicketsAsync(organizationId, projectIds, cancellationToken);
        IReadOnlyList<DashboardRuntimeRow> runtimes =
            await dashboardRepository.GetRuntimesAsync(organizationId, cancellationToken);

        return Resolve(projects, openTickets, runtimes, suppressedKeysByProject, DateOnly.FromDateTime(now));
    }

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
