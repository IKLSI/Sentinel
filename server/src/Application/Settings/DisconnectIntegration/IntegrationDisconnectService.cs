using Sentinel.Application.Abstractions;
using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Settings.DisconnectIntegration;

public class IntegrationDisconnectService(
    IOrganizationRepository organizationRepository,
    ICommitScopeFactory commitScopeFactory,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(RepositoryType platform, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result.Unauthorized();

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            QueryTracking.Tracked, cancellationToken);

        if (organization == null)
            return Result.NotFound();

        if (string.IsNullOrEmpty(organization.ProtectedTokenFor(platform)))
            return Result.NoContent();

        using (ICommitScope commitScope = commitScopeFactory.Begin())
        {
            if (platform == RepositoryType.GitHub)
                organization.GithubToken = null;
            else
                organization.GitlabToken = null;

            organization.UpdatedAt = DateTime.UtcNow;

            await commitScope.CommitAsync(cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Integrations));

        await auditLog.LogAsync(
            platform == RepositoryType.GitHub
                ? AuditAction.GithubIntegrationRemoved
                : AuditAction.GitlabIntegrationRemoved,
            entityType: AuditEntityTypes.Organization,
            organizationId: organizationId,
            userId: tenant.UserId,
            entityId: organizationId,
            jti: tenant.Jti);

        return Result.NoContent();
    }
}
