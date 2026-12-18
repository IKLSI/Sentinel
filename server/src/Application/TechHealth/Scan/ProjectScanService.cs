using Hangfire;
using Microsoft.Extensions.Logging;
using Sentinel.Application.Scanning;
using Sentinel.Application.Suppressions;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.TechHealth.Scan;

public class ProjectScanService(
    IProjectRepository projectRepository,
    IDependencyRepository dependencyRepository,
    IVulnerabilityRepository vulnerabilityRepository,
    ProjectInventoryAcquirer inventoryAcquirer,
    ProjectFindingsRefresher findingsRefresher,
    ProjectInventoryWriter inventoryWriter,
    ProjectHealthHistoryWriter healthHistoryWriter,
    ProjectHealthRecalculator healthRecalculator,
    ScanFollowUpService followUps,
    IRealtimeNotifier realtimeNotifier,
    ISystemScope systemScope,
    IDatabaseConnectionHolder connectionHolder,
    ProjectScanGate scanGate,
    ScanProgressTracker scanProgress,
    ILogger<ProjectScanService> logger)
{
    [AutomaticRetry(Attempts = 0)]
    public async Task ScanProjectAsync(Guid projectId, CancellationToken cancellationToken)
    {
        using CancellationTokenSource? cancellation = scanGate.TryStart(projectId, cancellationToken);

        if (cancellation == null)
        {
            logger.LogInformation("Project {ProjectId}: a scan is already running or was cancelled, this one is skipped",
                projectId);
            return;
        }

        try
        {
            await ScanExclusivelyAsync(projectId, cancellation.Token);
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogInformation("Project {ProjectId}: scan cancelled by a user", projectId);
        }
        finally
        {
            scanGate.Complete(projectId);
            scanProgress.Complete(projectId);
        }
    }

    private async Task ScanExclusivelyAsync(Guid projectId, CancellationToken cancellationToken)
    {
        using IDisposable elevation = systemScope.Enter();

        Project? project = await projectRepository.GetOrDefaultAsync(projectId,
            QueryTracking.Tracked, cancellationToken);

        if (project == null) return;

        try
        {
            await RunScanAsync(project, cancellationToken);
        }
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            await MarkScanFailedAsync(projectId, ScanFailureCauses.Of(exception));
            await RefreshInventoryCountsAsync(projectId);
            await NotifyProjectChangedAsync(project.OrganizationId, projectId);
            throw;
        }
        catch (OperationCanceledException)
        {
            await RefreshInventoryCountsAsync(projectId);
            await NotifyProjectChangedAsync(project.OrganizationId, projectId);
            throw;
        }
    }

    private async Task RunScanAsync(Project project, CancellationToken cancellationToken)
    {
        Guid projectId = project.Id;
        IProgress<ScanStage> progress = scanProgress.For(projectId, project.OrganizationId);
        progress.Report(ScanStage.Repository);

        DateTime? alertBaseline = project.LastReliableScanAt;
        ScanOutcomeSnapshot outcomeBefore = ScanOutcomeSnapshot.Of(project);

        Dictionary<string, DateTime> previousDetections =
            await vulnerabilityRepository.GetFirstDetectionsByProjectAsync(projectId, cancellationToken);

        InventoryAcquisition acquisition = await inventoryAcquirer.AcquireAsync(project, cancellationToken, progress);

        Project? reloadedProject = await projectRepository
            .GetOrDefaultWithHealthDetailsAsync(projectId, QueryTracking.Tracked, cancellationToken);

        if (reloadedProject == null) return;

        project = reloadedProject;

        bool vulnerabilityDataComplete = await findingsRefresher.RefreshAsync(project, acquisition,
            previousDetections, cancellationToken, progress);

        progress.Report(ScanStage.Scoring);
        scanGate.Seal(projectId);

        await using IAsyncDisposable connection = await connectionHolder.HoldOpenAsync(cancellationToken);

        HashSet<Guid> suppressedIds =
            await healthRecalculator.SuppressedVulnerabilityIdsAsync(project, cancellationToken);

        DateTime scannedAt = ApplyScanResult(project, acquisition, vulnerabilityDataComplete, suppressedIds);

        bool findingsReliable = project.Coverage == ScanCoverage.Covered
            && vulnerabilityDataComplete
            && acquisition.InventoryComplete;

        if (!vulnerabilityDataComplete)
            logger.LogWarning("Project {ProjectId}: vulnerability data incomplete for this scan", projectId);

        if (findingsReliable) project.LastReliableScanAt = scannedAt;

        await healthHistoryWriter.StageSnapshotAsync(project, scannedAt, cancellationToken);

        if (findingsReliable)
            await healthHistoryWriter.StageResolutionsAsync(project, previousDetections, scannedAt, cancellationToken);

        project.InventoryCounts = ProjectInventoryCounts.Of(project.Dependencies);

        await inventoryWriter.SaveAsync(cancellationToken);

        bool projectChanged = HasProjectChanged(project, acquisition, outcomeBefore, previousDetections);

        await followUps.RunAsync(project,
            new ScanFindingsContext(findingsReliable, alertBaseline, suppressedIds,
                projectChanged),
            cancellationToken);
    }

    private static DateTime ApplyScanResult(Project project, InventoryAcquisition acquisition,
        bool vulnerabilityDataComplete, HashSet<Guid> suppressedIds)
    {
        project.Coverage = ScanCoverageResolver.Resolve(project, acquisition.ScanRan, acquisition.ScanError,
            acquisition.ManifestsRead);
        project.HealthScore = project.Coverage == ScanCoverage.Covered
            ? HealthScoreCalculator.Calculate(project, vulnerability => suppressedIds.Contains(vulnerability.Id))
            : null;
        project.HealthGrade = project.HealthScore is { } score ? HealthScoreCalculator.ToGrade(score) : null;

        DateTime scannedAt = DateTime.UtcNow;
        project.LastScanAt = scannedAt;
        project.LastScanError = acquisition.ScanError
            ?? acquisition.Gap?.Code
            ?? (vulnerabilityDataComplete ? null : ErrorCodes.ScanVulnerabilityDataIncomplete);
        project.LastScanErrorDetail = acquisition.ScanError == null
            ? acquisition.Gap?.Detail
            : acquisition.ScanErrorDetail;

        return scannedAt;
    }

    private static bool HasProjectChanged(Project project, InventoryAcquisition acquisition,
        ScanOutcomeSnapshot outcomeBefore, Dictionary<string, DateTime> previousDetections) =>
        !acquisition.RepositoryUnchanged
        || acquisition.InventoryReplaced
        || outcomeBefore != ScanOutcomeSnapshot.Of(project)
        || !previousDetections.Keys.ToHashSet().SetEquals(project.Dependencies
            .SelectMany(dependency => dependency.Vulnerabilities)
            .Select(VulnerabilityIdentity.Of));

    private sealed record ScanOutcomeSnapshot(int? Score, string? Grade, ScanCoverage Coverage, string? Error)
    {
        public static ScanOutcomeSnapshot Of(Project project) =>
            new(project.HealthScore, project.HealthGrade, project.Coverage, project.LastScanError);
    }

    private async Task MarkScanFailedAsync(Guid projectId, string failureCause)
    {
        try
        {
            await projectRepository.MarkScanFailedAsync(projectId, ErrorCodes.ScanFailed, failureCause,
                DateTime.UtcNow, CancellationToken.None);
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Unable to record the scan failure of project {ProjectId}", projectId);
        }
    }

    private async Task RefreshInventoryCountsAsync(Guid projectId)
    {
        try
        {
            IReadOnlyList<Dependency> inventory =
                await dependencyRepository.ListCountableByProjectAsync(projectId, CancellationToken.None);

            await projectRepository.UpdateInventoryCountsAsync(projectId, ProjectInventoryCounts.Of(inventory),
                CancellationToken.None);
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Unable to refresh the inventory counts of project {ProjectId}", projectId);
        }
    }

    private Task NotifyProjectChangedAsync(Guid organizationId, Guid projectId) =>
        realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Project, projectId));
}
