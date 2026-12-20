using Microsoft.Extensions.Logging;
using Sentinel.Application.Audit;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Scanning;

public class FindingTicketSyncService(
    ITicketRepository ticketRepository,
    ITicketHistoryRepository ticketHistoryRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    ILogger<FindingTicketSyncService> logger)
{
    public async Task<FindingTicketSyncResult?> SyncAsync(Project project, CancellationToken cancellationToken)
    {
        try
        {
            IReadOnlyList<Ticket> tickets = await ticketRepository.ListFindingLinkedByProjectAsync(project.Id,
                new() { AsNoTracking = false, AsSplitQuery = false }, cancellationToken);

            if (tickets.Count == 0) return new FindingTicketSyncResult(tickets, TicketsChanged: false);

            HashSet<(FindingKind, string)> presentFindings = PresentFindings(project);
            HashSet<(FindingKind, string)> openFindings = tickets
                .Where(IsOpen)
                .Select(FindingOf)
                .ToHashSet();

            List<TicketHistory> changes = [];

            foreach (Ticket ticket in tickets)
            {
                (FindingKind, string) finding = FindingOf(ticket);
                bool isPresent = presentFindings.Contains(finding);

                if (IsOpen(ticket) && !isPresent)
                {
                    changes.Add(ChangeStatus(ticket, TicketStatus.Resolved));
                    ticket.AutoResolvedAt = DateTime.UtcNow;
                }
                else if (ticket is { Status: TicketStatus.Resolved, AutoResolvedAt: not null }
                    && isPresent
                    && openFindings.Add(finding))
                {
                    changes.Add(ChangeStatus(ticket, TicketStatus.New));
                    ticket.AutoResolvedAt = null;
                }
            }

            if (changes.Count == 0) return new FindingTicketSyncResult(tickets, TicketsChanged: false);

            using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
            {
                await ticketHistoryRepository.AddRangeAsync(changes, cancellationToken);
                await unitOfWork.CommitAsync(cancellationToken);
            }

            foreach (TicketHistory change in changes)
            {
                auditLog.Log(
                    AuditAction.TicketStatusChanged,
                    entityType: AuditEntityTypes.Ticket,
                    organizationId: project.OrganizationId,
                    userId: null,
                    entityId: change.TicketId);
            }

            return new FindingTicketSyncResult(tickets, TicketsChanged: true);
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Unable to synchronize finding tickets for project {ProjectId}", project.Id);

            return null;
        }
    }

    private static HashSet<(FindingKind, string)> PresentFindings(Project project)
    {
        HashSet<(FindingKind, string)> findings = [];

        foreach (Dependency dependency in project.Dependencies)
        {
            foreach (Vulnerability vulnerability in dependency.Vulnerabilities)
            {
                findings.Add((FindingKind.Vulnerability,
                    FindingKeys.ForVulnerability(dependency, vulnerability)));
            }

            if (FindingRules.IsOutdated(dependency))
                findings.Add((FindingKind.OutdatedDependency,
                    FindingKeys.ForDependency(dependency.Ecosystem, dependency.Name)));
        }

        foreach (RuntimeGroup group in RuntimeGrouping.ByName(project.Runtimes).Where(FindingRules.IsEol))
            findings.Add((FindingKind.EolRuntime, FindingKeys.ForRuntime(group.MostAtRisk.Name)));

        return findings;
    }

    private static TicketHistory ChangeStatus(Ticket ticket, TicketStatus status)
    {
        TicketHistory change = TicketQueries.CreateHistory(ticket.Id, null, TicketHistoryFields.Status,
            ticket.Status.ToString(), status.ToString());

        ticket.Status = status;
        ticket.UpdatedAt = DateTime.UtcNow;

        return change;
    }

    private static bool IsOpen(Ticket ticket) => TicketStatusRules.Open.Contains(ticket.Status);

    private static (FindingKind, string) FindingOf(Ticket ticket) => (ticket.FindingKind!.Value, ticket.FindingKey!);
}
