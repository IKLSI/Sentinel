using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Scanning;

public sealed record ScanFindingsContext(
    bool FindingsReliable,
    DateTime ScannedAt,
    DateTime? AlertBaseline,
    HashSet<Guid> SuppressedVulnerabilityIds);

public class ScanFollowUpService(
    FindingTicketSyncService findingTicketSync,
    CriticalVulnerabilityTicketService criticalVulnerabilityTickets,
    VulnerabilityAlertService vulnerabilityAlerts,
    IProjectRepository projectRepository,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier)
{
    public async Task RunAsync(Project project, ScanFindingsContext findings, CancellationToken cancellationToken)
    {
        bool ticketsChanged = false;

        if (findings.FindingsReliable)
        {
            FindingTicketSyncResult? sync = await findingTicketSync.SyncAsync(project, cancellationToken);
            bool ticketsCreated = await criticalVulnerabilityTickets.CreateMissingAsync(project, sync?.LinkedTickets,
                findings.SuppressedVulnerabilityIds, cancellationToken);
            ticketsChanged = sync?.TicketsChanged == true || ticketsCreated;
        }

        auditLog.Log(
            AuditAction.ScanCompleted,
            entityType: AuditEntityTypes.Project,
            organizationId: project.OrganizationId,
            userId: null,
            entityId: project.Id);

        if (ticketsChanged)
            await realtimeNotifier.NotifyOrganizationAsync(project.OrganizationId,
                new RealtimeEvent(RealtimeResources.Tickets,
                    ProjectIds: RealtimeEvent.AffectedProjects(project.Id)));

        await realtimeNotifier.NotifyOrganizationAsync(project.OrganizationId,
            new RealtimeEvent(RealtimeResources.Project, project.Id));

        if (!findings.FindingsReliable) return;

        bool alertsHandled = await vulnerabilityAlerts.TrySendAsync(project, findings.AlertBaseline,
            findings.SuppressedVulnerabilityIds, cancellationToken);

        if (alertsHandled)
            await projectRepository.MarkAlertedAsync(project.Id, findings.ScannedAt, cancellationToken);
    }
}
