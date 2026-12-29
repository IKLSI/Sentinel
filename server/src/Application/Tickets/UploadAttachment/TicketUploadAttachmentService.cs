using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Tickets.UploadAttachment;

public class TicketUploadAttachmentService(
    ITicketRepository ticketRepository,
    ITicketAttachmentRepository attachmentRepository,
    IOrganizationRepository organizationRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    IAttachmentStorage storage,
    TicketUploadAttachmentValidator validator) : IService
{
    public async Task<Result<TicketAttachmentDto>> ExecuteAsync(Guid ticketId, TicketAttachmentUploadModel? model,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid userId)
            return Result<TicketAttachmentDto>.Unauthorized();

        bool ticketExists = await ticketRepository
            .ExistsInOrganizationAsync(ticketId, organizationId, cancellationToken);

        if (!ticketExists)
            return Result<TicketAttachmentDto>.NotFound(ErrorCodes.TicketNotFound);

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess || model == null)
            return Result<TicketAttachmentDto>.From(validationResult);

        Guid attachmentId = Guid.CreateVersion7();
        AttachmentLocation location = await storage.SaveAsync(attachmentId, model.Content, cancellationToken);

        TicketAttachment attachment = new TicketAttachment
        {
            Id = attachmentId,
            TicketId = ticketId,
            UploadedById = userId,
            FileName = model.SanitizedFileName,
            Content = location.InlineContent,
            ContentLength = location.InlineContent?.LongLength ?? 0,
            ContentType = model.ContentType,
            CreatedAt = DateTime.UtcNow
        };

        bool quotaReached = false;

        await unitOfWorkManager.ExecuteInTransactionAsync(async token =>
        {
            await organizationRepository.LockForUpdateAsync(organizationId, token);

            long storedBytes = await attachmentRepository.SumContentLengthAsync(organizationId, token);
            quotaReached = storedBytes + attachment.ContentLength > OrganizationLimits.MaxAttachmentBytes;

            if (!quotaReached) await attachmentRepository.AddAsync(attachment, token);
        }, cancellationToken);

        if (quotaReached)
            return Result<TicketAttachmentDto>.Error(ErrorCodes.TicketAttachmentQuotaReached,
                new Dictionary<string, string>
                {
                    ["maxMegabytes"] = OrganizationLimits.MaxAttachmentMegabytes.ToString()
                });

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.TicketActivity, ticketId));

        auditLog.LogForTenant(
            AuditAction.AttachmentUploaded,
            entityType: AuditEntityTypes.TicketAttachment,
            entityId: attachmentId);

        return new TicketAttachmentDto
        {
            Id = attachment.Id,
            TicketId = attachment.TicketId,
            FileName = attachment.FileName,
            CreatedAt = attachment.CreatedAt
        };
    }

}
