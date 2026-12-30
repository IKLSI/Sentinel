using Sentinel.Application.Audit;
using Sentinel.Application.Common;
using Sentinel.Application.Jobs;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Remediation.Start;

public class StartRemediationService(
    RemediationTargetLoader targetLoader,
    IOrganizationRepository organizationRepository,
    IVulnerabilityRemediationRepository remediationRepository,
    IRemediationRunner runner,
    IJobScheduler jobs,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant) : IService
{
    public async Task<Result<RemediationDto>> ExecuteAsync(Guid projectId, RemediationKind kind,
        IReadOnlyCollection<string> selectedMajorUpdates, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<RemediationDto>.Unauthorized();

        if (!runner.IsConfigured)
            return Result<RemediationDto>.Error(ErrorCodes.RemediationUnavailable);

        if (await targetLoader.LoadOrDefaultAsync(projectId, organizationId, kind, selectedMajorUpdates,
                cancellationToken) is not var (project, targets))
            return Result<RemediationDto>.NotFound(ErrorCodes.ProjectNotFound);

        if (targets.Count == 0)
            return Result<RemediationDto>.Error(RemediationFailures.NothingToDo(kind));

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (organization == null || !RemediationRules.SupportsHost(project, organization))
            return Result<RemediationDto>.Error(ErrorCodes.RemediationHostUnsupported);

        if (string.IsNullOrEmpty(organization.ProtectedTokenFor(project.RepositoryType)))
            return Result<RemediationDto>.Error(ErrorCodes.RemediationTokenMissing);

        VulnerabilityRemediation? remediation = null;
        Result<RemediationDto>? failure = null;

        await unitOfWorkManager.ExecuteInTransactionAsync(async token =>
        {
            remediation = null;
            failure = null;

            DateTime now = DateTime.UtcNow;

            await organizationRepository.LockForUpdateAsync(organizationId, token);

            VulnerabilityRemediation? current = await remediationRepository.GetOrDefaultByProjectAsync(projectId, kind,
                new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, token);

            if (current is { IsInProgress: true } && !RemediationRules.IsStale(current, now))
            {
                failure = Result<RemediationDto>.Conflict(ErrorCodes.RemediationInProgress);
                return;
            }

            if (!await organizationRepository.TryConsumeRemediationAsync(organizationId,
                    new DateOnly(now.Year, now.Month, 1), OrganizationLimits.MaxRemediationsPerMonth, token))
            {
                failure = Result<RemediationDto>.Error(ErrorCodes.RemediationQuotaReached,
                    new Dictionary<string, string>
                    {
                        ["maxRemediations"] = OrganizationLimits.MaxRemediationsPerMonth.ToString()
                    });
                return;
            }

            if (current == null)
            {
                current = new VulnerabilityRemediation
                {
                    OrganizationId = organizationId,
                    ProjectId = projectId,
                    Kind = kind
                };

                await remediationRepository.AddAsync(current, token);
            }

            current.SelectedMajorUpdates = MajorUpdatesIn(kind, targets);
            Requeue(current, now);
            remediation = current;
        }, cancellationToken);

        if (failure != null)
            return failure;

        if (remediation == null)
            return Result<RemediationDto>.Error(ErrorCodes.RemediationStartFailed);

        Guid remediationId = remediation.Id;
        jobs.Enqueue<RemediationRunJob>(JobQueues.Default, job => job.StartAsync(remediationId,
            CancellationToken.None));

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Project, projectId));

        auditLog.LogForTenant(
            kind == RemediationKind.Libraries
                ? AuditAction.LibraryUpdateRequested
                : AuditAction.VulnerabilityRemediationRequested,
            entityType: AuditEntityTypes.Project,
            entityId: projectId);

        return RemediationMapper.ToDto(remediation);
    }

    private static List<string> MajorUpdatesIn(RemediationKind kind, IReadOnlyList<RemediationTarget> targets) =>
        kind == RemediationKind.Libraries
            ? targets.Where(target => target.IsMajorUpgrade).Select(target => target.Key).ToList()
            : [];

    private void Requeue(VulnerabilityRemediation remediation, DateTime now)
    {
        remediation.BranchName = RemediationRules.BranchNameFor(remediation.Kind);
        remediation.Status = RemediationStatus.Queued;
        remediation.RunnerJobId = null;
        remediation.MergeRequestUrl = null;
        remediation.FailureCode = null;
        remediation.ConfigTicketHash = null;
        remediation.ConfigTicketExpiresAt = null;
        remediation.CompletionTicketHash = null;
        remediation.RequestedById = tenant.UserId;
        remediation.CreatedAt = now;
        remediation.UpdatedAt = now;
    }
}
