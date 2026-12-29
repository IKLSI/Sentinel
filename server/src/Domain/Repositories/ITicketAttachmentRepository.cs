using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface ITicketAttachmentRepository : ICrudEntityWithIdRepository<TicketAttachment>
{
    Task<TicketAttachment?> GetOrDefaultInTicketAsync(Guid attachmentId, Guid ticketId,
        CancellationToken cancellationToken);

    Task<long> SumContentLengthAsync(Guid organizationId, CancellationToken cancellationToken);

    Task<IReadOnlyList<UserExportTicketAttachmentRow>> ListForUserDataExportAsync(Guid userId, int take,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<UserExportAttachmentContentRow>> ListContentsForUserAsync(
        IReadOnlyCollection<Guid> attachmentIds, Guid userId, CancellationToken cancellationToken);
}
