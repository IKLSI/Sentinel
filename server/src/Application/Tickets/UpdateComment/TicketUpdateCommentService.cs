using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Application.Tickets.AddComment;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.UpdateComment;

public class TicketUpdateCommentService(
    ITicketCommentRepository commentRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    TicketAddCommentValidator validator) : IService
{
    public async Task<Result<TicketCommentDto>> ExecuteAsync(Guid ticketId, Guid commentId, CreateCommentDto model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<TicketCommentDto>.From(validationResult);

        if (tenant.UserId is not Guid userId)
            return Result<TicketCommentDto>.Unauthorized();

        TicketComment? comment = await commentRepository
            .GetOrDefaultInTicketWithAuthorAsync(commentId, ticketId, cancellationToken);

        if (comment == null)
            return Result<TicketCommentDto>.NotFound(ErrorCodes.TicketCommentNotFound);

        if (comment.AuthorId != userId)
            return Result<TicketCommentDto>.Forbidden();

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            comment.Content = model.Content;
            comment.UpdatedAt = DateTime.UtcNow;

            await unitOfWork.CommitAsync(cancellationToken);
        }

        if (tenant.OrganizationId is Guid organizationId)
            await realtimeNotifier.NotifyOrganizationAsync(organizationId,
                new RealtimeEvent(RealtimeResources.TicketActivity, ticketId));

        auditLog.LogForTenant(
            AuditAction.CommentUpdated,
            entityType: AuditEntityTypes.TicketComment,
            entityId: commentId);

        return TicketMapper.ToDto(comment);
    }
}
