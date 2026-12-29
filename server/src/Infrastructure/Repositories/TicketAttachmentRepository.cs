using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class TicketAttachmentRepository(SentinelContext context)
    : CrudEntityWithIdRepository<TicketAttachment>(context), ITicketAttachmentRepository
{
    public Task<TicketAttachment?> GetOrDefaultInTicketAsync(Guid attachmentId, Guid ticketId,
        CancellationToken cancellationToken) =>
        Query(NoTracking)
            .FirstOrDefaultAsync(a => a.Id == attachmentId && a.TicketId == ticketId, cancellationToken);

    public Task<long> SumContentLengthAsync(Guid organizationId, CancellationToken cancellationToken) =>
        Query(NoTracking)
            .Where(a => a.Ticket.OrganizationId == organizationId)
            .SumAsync(a => a.ContentLength, cancellationToken);

    public async Task<IReadOnlyList<UserExportAttachmentContentRow>> ListContentsForUserAsync(
        IReadOnlyCollection<Guid> attachmentIds, Guid userId, CancellationToken cancellationToken) =>
        await Query(NoTracking)
            .Where(a => attachmentIds.Contains(a.Id) && a.UploadedById == userId && a.Content != null)
            .Select(a => new UserExportAttachmentContentRow(a.Id, a.Content!))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<UserExportTicketAttachmentRow>> ListForUserDataExportAsync(Guid userId, int take,
        CancellationToken cancellationToken) =>
        await Query(NoTracking)
            .Where(a => a.UploadedById == userId)
            .OrderByDescending(a => a.CreatedAt)
            .Take(take)
            .Select(a => new UserExportTicketAttachmentRow(
                a.Id,
                a.TicketId,
                a.Ticket.Number,
                a.FileName,
                a.ContentType,
                a.ContentLength,
                a.CreatedAt))
            .ToListAsync(cancellationToken);
}
