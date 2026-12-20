using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface ITicketCommentRepository : ICrudEntityWithIdRepository<TicketComment>
{
    Task<TicketComment?> GetOrDefaultInTicketAsync(Guid commentId, Guid ticketId,
        SingleEntityQueryOptions<TicketComment> options,
        CancellationToken cancellationToken);

    Task<TicketComment?> GetOrDefaultInTicketWithAuthorAsync(Guid commentId, Guid ticketId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<UserExportTicketCommentRow>> ListForUserDataExportAsync(Guid userId, int take,
        CancellationToken cancellationToken);
}
