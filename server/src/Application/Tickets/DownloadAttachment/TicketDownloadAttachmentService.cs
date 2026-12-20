using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.DownloadAttachment;

public class TicketDownloadAttachmentService(
    ITicketAttachmentRepository attachmentRepository,
    IAttachmentStorage storage,
    ITenantContext tenant) : IService
{
    public async Task<Result<FileDownload>> ExecuteAsync(Guid ticketId, Guid attachmentId,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is null)
            return Result<FileDownload>.Unauthorized();

        TicketAttachment? attachment = await attachmentRepository
            .GetOrDefaultInTicketAsync(attachmentId, ticketId, cancellationToken);

        if (attachment == null)
            return Result<FileDownload>.NotFound(ErrorCodes.TicketAttachmentNotFound);

        Stream? content = await storage.OpenReadAsync(attachment, cancellationToken);

        if (content == null)
            return Result<FileDownload>.NotFound(ErrorCodes.TicketAttachmentFileMissing);

        return new FileDownload(content, attachment.ContentType, attachment.FileName);
    }
}
