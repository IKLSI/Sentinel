using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Settings.DisconnectIntegration;

public class IntegrationDisconnectService(
    IOrganizationRepository organizationRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(RepositoryType platform, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result.Unauthorized();

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (organization == null)
            return Result.NotFound();

        if (string.IsNullOrEmpty(organization.ProtectedTokenFor(platform)))
            return Result.NoContent();

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            if (platform == RepositoryType.GitHub)
                organization.GithubToken = null;
            else
                organization.GitlabToken = null;

            organization.UpdatedAt = DateTime.UtcNow;

            await unitOfWork.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Integrations));

        auditLog.LogForTenant(
            platform == RepositoryType.GitHub
                ? AuditAction.GithubIntegrationRemoved
                : AuditAction.GitlabIntegrationRemoved,
            entityType: AuditEntityTypes.Organization,
            entityId: organizationId);

        return Result.NoContent();
    }
}
