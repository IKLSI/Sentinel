using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Tickets;

public class TicketCreator(
    ITicketRepository ticketRepository,
    TicketDetailLoader detailLoader,
    IOrganizationRepository organizationRepository,
    ICommitScopeFactory commitScopeFactory,
    IAuditLogService auditLog,
    ITenantContext tenant)
{
    public static RealtimeEvent CreatedEvent(Ticket ticket) =>
        new(RealtimeResources.Tickets, ProjectIds: RealtimeEvent.AffectedProjects(ticket.ProjectId));

    public async Task InsertAsync(Ticket ticket, CancellationToken cancellationToken)
    {
        TicketQueries.RecordCreation(ticket);

        await commitScopeFactory.ExecuteInTransactionAsync(async token =>
        {
            ticket.Number = await organizationRepository.AllocateTicketNumbersAsync(ticket.OrganizationId, 1, token);
            await ticketRepository.AddAsync(ticket, token);
        }, cancellationToken);
    }

    public async Task<Result<TicketDto>> AuditAndLoadAsync(Ticket ticket, CancellationToken cancellationToken)
    {
        auditLog.Log(
            AuditAction.TicketCreated,
            entityType: AuditEntityTypes.Ticket,
            organizationId: ticket.OrganizationId,
            userId: ticket.CreatedById,
            entityId: ticket.Id,
            jti: tenant.Jti);

        return await LoadDtoAsync(ticket.Id, cancellationToken);
    }

    public async Task<Result<TicketDto>> LoadDtoAsync(Guid ticketId, CancellationToken cancellationToken)
    {
        TicketDto? ticket = await detailLoader.LoadOrDefaultAsync(ticketId, cancellationToken);

        return Result<TicketDto>.Success(ticket!);
    }
}
