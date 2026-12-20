using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class TicketCommentRepository(SentinelContext context)
    : CrudEntityWithIdRepository<TicketComment>(context), ITicketCommentRepository
{
    public Task<TicketComment?> GetOrDefaultInTicketAsync(Guid commentId, Guid ticketId,
        SingleEntityQueryOptions<TicketComment> options,
        CancellationToken cancellationToken) =>
        Query(options)
            .FirstOrDefaultAsync(c => c.Id == commentId && c.TicketId == ticketId, cancellationToken);

    public Task<TicketComment?> GetOrDefaultInTicketWithAuthorAsync(Guid commentId, Guid ticketId,
        CancellationToken cancellationToken) =>
        Query(Tracked)
            .Include(c => c.Author)
            .FirstOrDefaultAsync(c => c.Id == commentId && c.TicketId == ticketId, cancellationToken);

    public async Task<IReadOnlyList<UserExportTicketCommentRow>> ListForUserDataExportAsync(Guid userId, int take,
        CancellationToken cancellationToken) =>
        await Query(NoTracking)
            .Where(c => c.AuthorId == userId)
            .OrderByDescending(c => c.CreatedAt)
            .Take(take)
            .Select(c => new UserExportTicketCommentRow(
                c.Id,
                c.TicketId,
                c.Ticket.Number,
                c.Content,
                c.CreatedAt,
                c.UpdatedAt))
            .ToListAsync(cancellationToken);
}
