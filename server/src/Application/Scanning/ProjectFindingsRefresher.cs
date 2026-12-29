using Sentinel.Domain.Entities;

namespace Sentinel.Application.Scanning;

public class ProjectFindingsRefresher(
    RepositoryScannerService repositoryScanner,
    VulnerabilityScanService vulnerabilityScanner,
    RuntimeEolScanService runtimeEolScanner,
    ExploitSignalEnricher exploitSignalEnricher,
    ProjectInventoryWriter inventoryWriter)
{
    public async Task<bool> RefreshAsync(Project project, InventoryAcquisition acquisition,
        IReadOnlyDictionary<string, DateTime> previousDetections,
        IReadOnlyDictionary<string, DateTime> previousExploitations, CancellationToken cancellationToken,
        IProgress<ScanStage>? progress = null)
    {
        if (acquisition.ReusesExistingInventory)
        {
            progress?.Report(ScanStage.Registries);
            await repositoryScanner.RefreshVersionsAsync(project.Dependencies.ToList(), cancellationToken);
        }

        if (acquisition.InventoryReplaced)
        {
            project.LastScannedCommitSha = acquisition.ScannedCommitSha;
            project.LastScannedParserVersion = ManifestParserService.Version;
        }

        progress?.Report(ScanStage.Advisories);

        Task<VulnerabilityScanOutcome> vulnerabilityScan = vulnerabilityScanner
            .ScanAsync(project.Dependencies.ToList(), previousDetections, cancellationToken);
        Task<IReadOnlyList<RuntimeEolResult>> runtimeScan =
            runtimeEolScanner.ScanAsync(project.Runtimes.ToList(), cancellationToken);

        await Task.WhenAll(vulnerabilityScan, runtimeScan);

        VulnerabilityScanOutcome vulnerabilityOutcome = await vulnerabilityScan;

        await inventoryWriter.StageVulnerabilityChangesAsync(vulnerabilityOutcome.Results, cancellationToken);
        ProjectInventoryWriter.StageRuntimeChanges(await runtimeScan);
        await exploitSignalEnricher.EnrichAsync(project.Dependencies.ToList(), previousExploitations,
            cancellationToken);

        return vulnerabilityOutcome.IsComplete;
    }
}
