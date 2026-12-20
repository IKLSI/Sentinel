using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.DeleteComment;

public class TicketDeleteCommentService(
    ITicketCommentRepository commentRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid ticketId, Guid commentId, CancellationToken cancellationToken)
    {
        if (tenant.UserId is not Guid userId)
            return Result.Unauthorized();

        TicketComment? comment = await commentRepository.GetOrDefaultInTicketAsync(commentId, ticketId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (comment == null)
            return Result.NotFound(ErrorCodes.TicketCommentNotFound);

        if (comment.AuthorId != userId)
            return Result.Forbidden();

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            commentRepository.Remove(comment);
            await unitOfWork.CommitAsync(cancellationToken);
        }

        if (tenant.OrganizationId is Guid organizationId)
        {
            await realtimeNotifier.NotifyOrganizationAsync(organizationId,
                new RealtimeEvent(RealtimeResources.TicketActivity, ticketId));
        }

        auditLog.LogForTenant(
            AuditAction.CommentDeleted,
            entityType: AuditEntityTypes.TicketComment,
            entityId: commentId);

        return Result.NoContent();
    }
}
