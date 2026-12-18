using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Dashboard.GetStats;

public class ProjectNextActionLoader(IProjectRepository projectRepository, IDashboardRepository dashboardRepository)
{
    public async Task<IReadOnlyDictionary<Guid, NextActionDto?>> LoadAsync(Guid organizationId,
        IReadOnlyCollection<Guid> projectIds, CancellationToken cancellationToken)
    {
        if (projectIds.Count == 0) return new Dictionary<Guid, NextActionDto?>();

        IReadOnlyList<Project> projects =
            await projectRepository.ListScoringGraphsByIdsAsync(organizationId, projectIds, cancellationToken);
        IReadOnlyList<OpenTicketRow> openTickets =
            await dashboardRepository.GetOpenTicketsAsync(organizationId, projectIds, cancellationToken);
        IReadOnlyList<DashboardRuntimeRow> runtimes =
            await dashboardRepository.GetRuntimesAsync(organizationId, cancellationToken);

        return Resolve(projects, openTickets, runtimes, DateOnly.FromDateTime(DateTime.UtcNow));
    }

    public static IReadOnlyDictionary<Guid, NextActionDto?> Resolve(IReadOnlyList<Project> projects,
        IReadOnlyList<OpenTicketRow> openTickets, IReadOnlyList<DashboardRuntimeRow> runtimes, DateOnly today)
    {
        IReadOnlyList<RuntimeDeadline> deadlines = RuntimeDeadlineCalculator.Compute(runtimes, today);
        ILookup<Guid?, OpenTicketRow> ticketsByProject = openTickets.ToLookup(ticket => ticket.ProjectId);

        return projects.ToDictionary(
            project => project.Id,
            project => NextActionResolver.Resolve(project, ticketsByProject[project.Id].ToList(), deadlines));
    }
}
