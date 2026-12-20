using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.UpdateTeamsWebhook;

public class TeamsWebhookUpdateService(
    IProjectRepository projectRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    TokenProtector tokenProtector,
    TeamsWebhookUpdateValidator validator) : IService
{
    public async Task<Result<TeamsWebhookStatusDto>> ExecuteAsync(Guid projectId, UpdateTeamsWebhookDto model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<TeamsWebhookStatusDto>.From(validationResult);

        if (tenant.OrganizationId is not Guid organizationId)
            return Result<TeamsWebhookStatusDto>.Unauthorized();

        Project? project = await projectRepository.GetOrDefaultInOrganizationAsync(projectId, organizationId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (project == null)
            return Result<TeamsWebhookStatusDto>.NotFound(ErrorCodes.ProjectNotFound);

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            project.TeamsWebhookUrl = string.IsNullOrWhiteSpace(model.Url)
                ? null
                : tokenProtector.Protect(model.Url.Trim());
            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Project, projectId));

        auditLog.LogForTenant(
            AuditAction.ProjectUpdated,
            entityType: AuditEntityTypes.Project,
            entityId: projectId);

        return new TeamsWebhookStatusDto { Configured = project.TeamsWebhookUrl != null };
    }
}
