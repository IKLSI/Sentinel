using System.Text.Json.Nodes;
using Sentinel.Application.Common;
using Sentinel.Application.Projects;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Git;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;
using Sentinel.SharedKernel.Abstractions;
using Sentinel.SharedKernel.Helpers;

namespace Sentinel.Application.Remediation.GetConfig;

public class RemediationConfigService(
    IVulnerabilityRemediationRepository remediationRepository,
    IProjectRepository projectRepository,
    IVulnerabilitySuppressionRepository suppressionRepository,
    IOrganizationRepository organizationRepository,
    TokenProtector tokenProtector,
    IUnitOfWorkManager unitOfWorkManager,
    ISystemScope systemScope) : IService
{
    public async Task<Result<JsonObject>> ExecuteAsync(Guid remediationId, string? configTicket,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(configTicket))
            return Result<JsonObject>.Unauthorized(ErrorCodes.RemediationTicketInvalid);

        using IDisposable elevation = systemScope.Enter();

        VulnerabilityRemediation? remediation = await remediationRepository.GetOrDefaultWithProjectAsync(
            remediationId, new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (remediation == null || !AcceptsTicket(remediation, configTicket))
            return Result<JsonObject>.Unauthorized(ErrorCodes.RemediationTicketInvalid);

        using (IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork())
        {
            remediation.ConfigTicketHash = null;
            remediation.ConfigTicketExpiresAt = null;

            await unitOfWork.CommitAsync(cancellationToken);
        }

        if (!RepositoryLocation.TryParse(remediation.Project.RepositoryUrl, out RepositoryLocation location))
            return Result<JsonObject>.Error(ErrorCodes.ProjectInvalidRepositoryUrl);

        IReadOnlyList<RemediationTarget> targets = await TargetsOfAsync(remediation.ProjectId,
            remediation.OrganizationId, cancellationToken);

        if (targets.Count == 0)
            return Result<JsonObject>.Error(ErrorCodes.RemediationNotEligible);

        Organization? organization = await organizationRepository.GetOrDefaultAsync(remediation.OrganizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        RepositoryAccess access = RepositoryAccessFactory.For(remediation.Project, organization, tokenProtector);

        if (string.IsNullOrEmpty(access.Token))
            return Result<JsonObject>.Error(ErrorCodes.RemediationTokenMissing);

        return RenovateConfigBuilder.Build(targets, remediation.Project, location, access);
    }

    private async Task<IReadOnlyList<RemediationTarget>> TargetsOfAsync(Guid projectId, Guid organizationId,
        CancellationToken cancellationToken)
    {
        Project? project = await projectRepository.GetOrDefaultInOrganizationWithVulnerableDependenciesAsync(
            projectId, organizationId, cancellationToken);

        if (project == null) return [];

        IReadOnlySet<string> suppressedKeys =
            await suppressionRepository.ListActiveFindingKeysAsync(projectId, DateTime.UtcNow, cancellationToken);

        return RemediationRules.TargetsFor(RemediationRules.RemediableFindings(project.Dependencies, suppressedKeys));
    }

    private static bool AcceptsTicket(VulnerabilityRemediation remediation, string configTicket) =>
        remediation is { Status: RemediationStatus.Queued or RemediationStatus.Running }
        && remediation.ConfigTicketHash != null
        && remediation.ConfigTicketExpiresAt > DateTime.UtcNow
        && SecureToken.Matches(remediation.ConfigTicketHash, configTicket);
}
