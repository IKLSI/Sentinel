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
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Remediation.GetConfig;

public class RemediationConfigService(
    IVulnerabilityRemediationRepository remediationRepository,
    RemediationTargetLoader targetLoader,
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

        if (await targetLoader.LoadOrDefaultAsync(remediation.ProjectId, remediation.OrganizationId,
                remediation.Kind, remediation.SelectedMajorUpdates, cancellationToken) is not var (_, targets)
            || targets.Count == 0)
            return Result<JsonObject>.Error(RemediationFailures.NothingToDo(remediation.Kind));

        Organization? organization = await organizationRepository.GetOrDefaultAsync(remediation.OrganizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        RepositoryAccess access = RepositoryAccessFactory.For(remediation.Project, organization, tokenProtector);

        if (string.IsNullOrEmpty(access.Token))
            return Result<JsonObject>.Error(ErrorCodes.RemediationTokenMissing);

        return RenovateConfigBuilder.Build(targets, remediation.Project, location, access, remediation.Kind);
    }

    private static bool AcceptsTicket(VulnerabilityRemediation remediation, string configTicket) =>
        remediation is { Status: RemediationStatus.Queued or RemediationStatus.Running }
        && remediation.ConfigTicketHash != null
        && remediation.ConfigTicketExpiresAt > DateTime.UtcNow
        && SecureToken.Matches(remediation.ConfigTicketHash, configTicket);
}
