using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.Delete;

public class TicketDeleteService(
    ITicketRepository ticketRepository,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid ticketId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result.Unauthorized();

        Ticket? ticket = await ticketRepository.GetOrDefaultAsync(ticketId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null },
            cancellationToken);

        int deleted = await ticketRepository.DeleteInOrganizationAsync(ticketId, organizationId, cancellationToken);

        if (deleted == 0)
            return Result.NotFound(ErrorCodes.TicketNotFound);

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Ticket, ticketId,
                RealtimeEvent.AffectedProjects(ticket?.ProjectId)));

        auditLog.LogForTenant(
            AuditAction.TicketDeleted,
            entityType: AuditEntityTypes.Ticket,
            entityId: ticketId);

        return Result.NoContent();
    }
}
