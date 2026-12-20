using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.Update;

public class TicketUpdateService(
    ITicketRepository ticketRepository,
    ITicketHistoryRepository ticketHistoryRepository,
    TicketDetailLoader detailLoader,
    TicketLinkChecker linkChecker,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    TicketUpdateValidator validator) : IService
{
    public async Task<Result<TicketDto>> ExecuteAsync(Guid ticketId, UpdateTicketDto model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<TicketDto>.From(validationResult);

        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid userId)
            return Result<TicketDto>.Unauthorized();

        Ticket? ticket = await ticketRepository.GetOrDefaultAsync(ticketId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (ticket == null)
            return Result<TicketDto>.NotFound(ErrorCodes.TicketNotFound);

        if (await linkChecker.FindMissingAsync(model.ProjectId, model.AssignedToId, organizationId,
                cancellationToken) is { } missingLinkCode)
            return Result<TicketDto>.NotFound(missingLinkCode);

        Guid? previousProjectId = ticket.ProjectId;
        bool statusChanged = model.Status.HasValue && model.Status.Value != ticket.Status;

        List<TicketHistory> changes = ApplyChanges(ticket, model, userId);

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            if (changes.Count > 0)
                await ticketHistoryRepository.AddRangeAsync(changes, cancellationToken);

            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Ticket, ticketId,
                RealtimeEvent.AffectedProjects(previousProjectId, ticket.ProjectId)));

        auditLog.LogForTenant(
            statusChanged ? AuditAction.TicketStatusChanged : AuditAction.TicketUpdated,
            entityType: AuditEntityTypes.Ticket,
            entityId: ticketId);

        TicketDto? updated = await detailLoader.LoadOrDefaultAsync(ticketId, cancellationToken);

        return Result<TicketDto>.Success(updated!);
    }

    private static Guid? RequestedValue(Guid? requested, bool clear, Guid? current) =>
        requested ?? (clear ? null : current);

    private static List<TicketHistory> ApplyChanges(Ticket ticket, UpdateTicketDto model, Guid userId)
    {
        List<TicketHistory> changes = [];

        if (model.Title != null && model.Title != ticket.Title)
            ticket.Title = model.Title;

        if (model.Description != null && model.Description != ticket.Description)
            ticket.Description = model.Description;

        if (model.Priority.HasValue && model.Priority.Value != ticket.Priority)
        {
            changes.Add(TicketQueries.CreateHistory(ticket.Id, userId, TicketHistoryFields.Priority,
                ticket.Priority.ToString(), model.Priority.Value.ToString()));
            ticket.Priority = model.Priority.Value;
        }

        if (model.Type.HasValue && model.Type.Value != ticket.Type)
        {
            changes.Add(TicketQueries.CreateHistory(ticket.Id, userId, TicketHistoryFields.Type,
                ticket.Type.ToString(), model.Type.Value.ToString()));
            ticket.Type = model.Type.Value;
        }

        Guid? projectId = RequestedValue(model.ProjectId, model.ClearProject, ticket.ProjectId);

        if (projectId != ticket.ProjectId)
        {
            ticket.ProjectId = projectId;
            ticket.FindingKind = null;
            ticket.FindingKey = null;
        }

        Guid? assignedToId = RequestedValue(model.AssignedToId, model.ClearAssignee, ticket.AssignedToId);

        if (assignedToId != ticket.AssignedToId)
        {
            changes.Add(TicketQueries.CreateHistory(ticket.Id, userId, TicketHistoryFields.AssignedTo,
                ticket.AssignedToId?.ToString(), assignedToId?.ToString()));
            ticket.AssignedToId = assignedToId;
        }

        if (model.Status is TicketStatus newStatus && newStatus != ticket.Status)
        {
            changes.Add(TicketQueries.CreateHistory(ticket.Id, userId, TicketHistoryFields.Status,
                ticket.Status.ToString(), newStatus.ToString()));
            ticket.Status = newStatus;
            ticket.AutoResolvedAt = null;
        }

        ticket.UpdatedAt = DateTime.UtcNow;

        return changes;
    }
}
