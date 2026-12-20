using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.AddComment;

public class TicketAddCommentService(
    ITicketRepository ticketRepository,
    ITicketCommentRepository commentRepository,
    IUserRepository userRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    TicketAddCommentValidator validator) : IService
{
    public async Task<Result<TicketCommentDto>> ExecuteAsync(Guid ticketId, CreateCommentDto model,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid userId)
            return Result<TicketCommentDto>.Unauthorized();

        Ticket? ticket = await ticketRepository.GetOrDefaultAsync(ticketId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (ticket == null)
            return Result<TicketCommentDto>.NotFound(ErrorCodes.TicketNotFound);

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<TicketCommentDto>.From(validationResult);

        TicketComment comment = new TicketComment
        {
            TicketId = ticketId,
            AuthorId = userId,
            Content = model.Content,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            await commentRepository.AddAsync(comment, cancellationToken);
            ticket.UpdatedAt = DateTime.UtcNow;

            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.TicketActivity, ticketId));

        auditLog.LogForTenant(
            AuditAction.CommentAdded,
            entityType: AuditEntityTypes.TicketComment,
            entityId: comment.Id);

        string? authorName = await userRepository.GetOrDefaultFullNameAsync(userId, cancellationToken);

        return new TicketCommentDto
        {
            Id = comment.Id,
            AuthorId = comment.AuthorId,
            AuthorName = authorName ?? string.Empty,
            Content = comment.Content,
            CreatedAt = comment.CreatedAt
        };
    }
}
