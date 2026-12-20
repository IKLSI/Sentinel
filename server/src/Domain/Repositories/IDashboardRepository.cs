namespace Sentinel.Domain.Repositories;

public interface IDashboardRepository
{
    Task<IReadOnlyList<UrgentTicketRow>> ListUrgentTicketsAsync(Guid organizationId, int take,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<ClosedTicketActivityRow>> ListClosedTicketActivityAsync(Guid organizationId, DateTime since,
        int take, CancellationToken cancellationToken);

    Task<IReadOnlyList<CreatedTicketActivityRow>> ListCreatedTicketActivityAsync(Guid organizationId, DateTime since,
        int take, CancellationToken cancellationToken);

    Task<IReadOnlyList<VulnerabilityActivityRow>> ListCriticalVulnerabilityActivityAsync(Guid organizationId,
        DateTime since, CancellationToken cancellationToken);

    Task<VulnerabilityFlowCountsRow> GetVulnerabilityFlowCountsAsync(Guid organizationId, DateTime windowStart,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<ScoreSnapshotRow>> ListScoreSnapshotsAsync(Guid organizationId, DateOnly windowStart,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<OpenTicketRow>> ListUnassignedCriticalTicketsAsync(Guid organizationId,
        IReadOnlyCollection<Guid> projectIds, CancellationToken cancellationToken);

    Task<IReadOnlyList<DashboardProjectRow>> ListProjectsAsync(Guid organizationId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<DashboardRuntimeRow>> ListRuntimesAsync(Guid organizationId,
        CancellationToken cancellationToken);
}
