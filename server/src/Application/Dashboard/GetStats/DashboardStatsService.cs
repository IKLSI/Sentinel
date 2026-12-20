using Sentinel.Application.Common;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Dashboard.GetStats;

public class DashboardStatsService(
    IDashboardRepository dashboardRepository,
    IProjectRepository projectRepository,
    IVulnerabilitySuppressionRepository suppressionRepository,
    DashboardCache dashboardCache,
    ITenantContext tenant) : IService
{
    private const int ActivityCount = 8;
    private const int TicketActivityFetchCount = ActivityCount * 4;
    private const int ProjectRowCount = 5;
    private const int UrgentTicketCount = 30;
    private const int WindowDays = 30;

    public async Task<Result<DashboardStatsDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || organizationId == Guid.Empty)
            return Result<DashboardStatsDto>.Unauthorized();

        if (dashboardCache.TryGet(organizationId, out DashboardStatsDto? cached))
            return cached!;

        SemaphoreSlim buildGate = dashboardCache.BuildGateOf(organizationId);

        await buildGate.WaitAsync(cancellationToken);

        try
        {
            if (dashboardCache.TryGet(organizationId, out cached))
                return cached!;

            long version = dashboardCache.VersionOf(organizationId);

            DashboardStatsDto stats = await BuildAsync(organizationId, cancellationToken);

            dashboardCache.Store(organizationId, version, stats);

            return stats;
        }
        finally
        {
            buildGate.Release();
        }
    }

    private async Task<DashboardStatsDto> BuildAsync(Guid organizationId, CancellationToken cancellationToken)
    {
        DateTime now = DateTime.UtcNow;
        DateOnly today = DateOnly.FromDateTime(now);
        DateOnly windowStart = today.AddDays(-(WindowDays - 1));
        DateTime windowStartAt = windowStart.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);

        IReadOnlyList<DashboardProjectRow> projects =
            await dashboardRepository.ListProjectsAsync(organizationId, cancellationToken);
        IReadOnlyList<DashboardRuntimeRow> runtimes =
            await dashboardRepository.ListRuntimesAsync(organizationId, cancellationToken);
        List<Guid> priorityIds = ProjectHealthBuilder.SelectPriorityIds(projects, ProjectRowCount);
        IReadOnlyList<OpenTicketRow> unassignedCriticalTickets = await dashboardRepository
            .ListUnassignedCriticalTicketsAsync(organizationId, priorityIds, cancellationToken);
        IReadOnlyList<ScoreSnapshotRow> snapshots = await LoadSnapshotsAsync(organizationId, projects, windowStart,
            today, cancellationToken);
        VulnerabilityFlowCountsRow flowCounts = await dashboardRepository
            .GetVulnerabilityFlowCountsAsync(organizationId, windowStartAt, cancellationToken);
        List<ActivityItemDto> recentActivity = await BuildRecentActivityAsync(organizationId, now, cancellationToken);
        List<UrgentTicketDto> urgentTickets = await BuildUrgentTicketsAsync(organizationId, cancellationToken);

        IReadOnlyList<RuntimeDeadline> deadlines = RuntimeDeadlineCalculator.Compute(runtimes, today);
        IReadOnlyList<Project> priorityProjects = await projectRepository.ListNextActionGraphsByIdsAsync(
            organizationId, priorityIds, cancellationToken);
        Dictionary<Guid, HashSet<Guid>> suppressedIdsByProject =
            await LoadSuppressedIdsAsync(priorityProjects, now, cancellationToken);
        List<ScorePointDto> scoreHistory = ScoreHistoryBuilder.Build(snapshots, windowStart, today);

        return new DashboardStatsDto
        {
            Overview = ParkOverviewCalculator.Build(projects, deadlines, ScoreHistoryBuilder.Delta(scoreHistory)),
            ScoreHistory = scoreHistory,
            VulnerabilityFlow = VulnerabilityFlowBuilder.Build(flowCounts.Opened, flowCounts.ResolvedDetections,
                flowCounts.Resolutions, windowStart, today),
            UrgentTickets = urgentTickets,
            Projects = ProjectHealthBuilder.Build(priorityIds, priorityProjects,
                ScoreHistoryBuilder.ScoresAt(snapshots, windowStart, today), unassignedCriticalTickets, deadlines, suppressedIdsByProject),
            RecentActivity = recentActivity,
        };
    }

    private async Task<Dictionary<Guid, HashSet<Guid>>> LoadSuppressedIdsAsync(IReadOnlyList<Project> projects,
        DateTime now, CancellationToken cancellationToken)
    {
        IReadOnlyDictionary<Guid, IReadOnlySet<string>> keysByProject = await suppressionRepository
            .ListActiveFindingKeysByProjectAsync(projects.Select(project => project.Id).ToList(), now,
                cancellationToken);

        return projects.ToDictionary(
            project => project.Id,
            project => SuppressedVulnerabilities.IdsIn(project, keysByProject[project.Id]));
    }

    private async Task<List<UrgentTicketDto>> BuildUrgentTicketsAsync(Guid organizationId,
        CancellationToken cancellationToken)
    {
        IReadOnlyList<UrgentTicketRow> rows = await dashboardRepository.ListUrgentTicketsAsync(organizationId,
            UrgentTicketCount, cancellationToken);

        return rows.Select(row => new UrgentTicketDto
        {
            Id = row.Id.ToString(),
            Reference = TicketReference.For(row.Number),
            Title = row.Title,
            Priority = row.Priority,
            Type = row.Type,
            ProjectName = row.ProjectName,
            AssignedToId = row.AssignedToId,
            AssignedToName = row.AssignedToName,
            CommentCount = row.CommentCount,
        }).ToList();
    }

    private async Task<IReadOnlyList<ScoreSnapshotRow>> LoadSnapshotsAsync(Guid organizationId,
        IReadOnlyList<DashboardProjectRow> projects, DateOnly windowStart, DateOnly today,
        CancellationToken cancellationToken)
    {
        IReadOnlyList<ScoreSnapshotRow> stored = await dashboardRepository.ListScoreSnapshotsAsync(organizationId,
            windowStart, cancellationToken);

        HashSet<Guid> projectIds = projects.Select(p => p.Id).ToHashSet();

        IEnumerable<ScoreSnapshotRow> current = projects
            .Where(p => p.HealthScore != null)
            .Select(p => new ScoreSnapshotRow(p.Id, today, p.HealthScore!.Value));

        return
        [
            .. stored.Where(s => projectIds.Contains(s.ProjectId) && s.Day < today),
            .. current,
        ];
    }

    private async Task<List<ActivityItemDto>> BuildRecentActivityAsync(Guid organizationId, DateTime now,
        CancellationToken cancellationToken)
    {
        DateTime since = now.AddDays(-7);
        List<ActivityItemDto> items = [];

        IReadOnlyList<ClosedTicketActivityRow> closedTickets = await dashboardRepository
            .ListClosedTicketActivityAsync(organizationId, since, TicketActivityFetchCount, cancellationToken);

        items.AddRange(closedTickets.Select(ticket => TicketActivity(ActivityTypes.Resolved, ActivityColors.Accent, ticket.Id, ticket.Number,
            ticket.UpdatedAt, ticket.ProjectId, ticket.ProjectName,
            PersonName.Format(ticket.AssigneeFirstName, ticket.AssigneeLastName)
                ?? PersonName.Format(ticket.CreatedByFirstName, ticket.CreatedByLastName))));

        IReadOnlyList<CreatedTicketActivityRow> createdTickets = await dashboardRepository
            .ListCreatedTicketActivityAsync(organizationId, since, TicketActivityFetchCount, cancellationToken);

        items.AddRange(createdTickets.Select(ticket => TicketActivity(ActivityTypes.Created, ActivityColors.Green, ticket.Id, ticket.Number,
            ticket.CreatedAt, ticket.ProjectId, ticket.ProjectName,
            PersonName.Format(ticket.CreatedByFirstName, ticket.CreatedByLastName))));

        items.AddRange(await BuildVulnerabilityActivityAsync(organizationId, since, cancellationToken));

        return [.. ActivityGrouper.Group(items.OrderByDescending(a => a.Timestamp).ToList()).Take(ActivityCount)];
    }

    private static ActivityItemDto TicketActivity(string type, string color, Guid ticketId, int number,
        DateTime timestamp, Guid? projectId, string? projectName, string? userName)
    {
        List<string> detailParts = [];
        if (projectName is not null) detailParts.Add(projectName);
        if (userName is not null) detailParts.Add(userName);

        return new ActivityItemDto
        {
            Color = color,
            Timestamp = timestamp,
            Detail = detailParts.Count > 0 ? string.Join(" · ", detailParts) : null,
            TicketId = ticketId.ToString(),
            ProjectId = projectId?.ToString(),
            Type = type,
            Reference = TicketReference.For(number),
            ProjectName = projectName,
        };
    }

    private async Task<List<ActivityItemDto>> BuildVulnerabilityActivityAsync(Guid organizationId, DateTime since,
        CancellationToken cancellationToken)
    {
        IReadOnlyList<VulnerabilityActivityRow> recentVulnerabilities = await dashboardRepository
            .ListCriticalVulnerabilityActivityAsync(organizationId, since, cancellationToken);

        return recentVulnerabilities
            .GroupBy(v => v.ProjectId)
            .Select(group =>
            {
                VulnerabilityActivityRow worst = group.OrderByDescending(v => v.CvssScore).First();
                int count = group.Count();

                return new ActivityItemDto
                {
                    Color = ActivityColors.Red,
                    Timestamp = group.Max(v => v.DetectedAt),
                    ProjectId = group.Key.ToString(),
                    Count = count > 1 ? count : null,
                    Type = ActivityTypes.Vulnerability,
                    ProjectName = worst.ProjectName,
                    VulnCveId = worst.CveId,
                    VulnOtherCount = count > 1 ? count - 1 : null,
                    VulnCvssScore = (double?)worst.CvssScore,
                };
            })
            .ToList();
    }
}
