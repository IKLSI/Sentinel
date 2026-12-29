using System.Globalization;
using Microsoft.Extensions.Logging;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Git;
using Sentinel.Domain.TechHealth;
using Sentinel.Domain.Versioning;

namespace Sentinel.Application.Scanning;

public sealed record InventoryGap(string Code, string? Detail = null)
{
    public bool IsTransient => Code == ErrorCodes.ScanInventoryUnreadableFile;
}

public record ScanOutcome(List<Dependency> Dependencies, List<Runtime> Runtimes, string? Error, int ManifestsRead = 0,
    InventoryGap? Gap = null, string? ErrorDetail = null, ManifestReadReport? Manifests = null)
{
    public bool IsComplete => Gap == null;
}

public sealed record RepositoryScanScope(string? Branch, string? RootPath)
{
    public static readonly RepositoryScanScope Default = new(null, null);
}

internal record ParsedManifest(string FileName, string Directory, bool IsLockFile, List<Dependency> Dependencies,
    List<Runtime> Runtimes, LockGraph? Graph = null);

public class RepositoryScannerService(
    IRepositoryHostClient hostClient,
    ManifestParserService parser,
    RegistryMetadataApplier registryMetadata,
    ILogger<RepositoryScannerService> logger)
{
    private const int MaxConcurrentDownloads = 10;
    private const int MaxManifestFiles = 200;
    private static readonly TimeSpan MaxRepositoryReadDuration = TimeSpan.FromMinutes(5);

    private sealed record ManifestFile(string Name, string Url, string Path);

    public Task<string?> GetHeadCommitAsync(string repoUrl, RepositoryAccess? access, string? branch,
        CancellationToken cancellationToken)
    {
        if (!RepositoryLocation.TryParse(repoUrl, out RepositoryLocation location))
            return Task.FromResult<string?>(null);

        return hostClient.GetHeadCommitAsync(location.Host, location.Owner, location.Repository, access, branch,
            cancellationToken);
    }

    public async Task RefreshVersionsAsync(List<Dependency> dependencies, CancellationToken cancellationToken)
    {
        if (dependencies.Count == 0) return;

        await registryMetadata.ApplyAsync(RegistryCandidates(dependencies), cancellationToken);

        foreach (Dependency dependency in dependencies)
            dependency.Status = dependency.Vulnerabilities.Count > 0
                ? DependencyStatus.Vulnerable
                : DependencyStatusCalculator.For(dependency);
    }

    public async Task<ScanOutcome> ScanRepositoryAsync(Guid projectId, string repoUrl, RepositoryAccess? access,
        string? commitSha, RepositoryScanScope? scope, CancellationToken cancellationToken,
        IProgress<ScanStage>? progress = null)
    {
        RepositoryScanScope effectiveScope = scope ?? RepositoryScanScope.Default;
        string? rootPath = RepositoryScanPaths.NormalizeRootPath(effectiveScope.RootPath);

        using CancellationTokenSource repositoryRead =
            CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        repositoryRead.CancelAfter(MaxRepositoryReadDuration);

        try
        {
            if (!RepositoryLocation.TryParse(repoUrl, out RepositoryLocation location))
                return FailedScan(ErrorCodes.ScanInvalidRepositoryUrl);

            string? reference = string.IsNullOrEmpty(commitSha) ? effectiveScope.Branch : commitSha;
            RepositoryFileListing listing = await hostClient.ListFilesAsync(location.Host, location.Owner,
                location.Repository, access, reference, repositoryRead.Token);

            if (listing.Files.Count == 0) return FailedScan(ErrorCodes.ScanNoAccessibleFiles);

            progress?.Report(ScanStage.Manifests);

            ScanOutcome inventory = await ReadInventoryAsync(projectId, repoUrl, location.Host, listing, rootPath,
                access, repositoryRead.Token);

            progress?.Report(ScanStage.Registries);
            await registryMetadata.ApplyAsync(RegistryCandidates(inventory.Dependencies), cancellationToken);

            foreach (Dependency dep in inventory.Dependencies)
                dep.Status = DependencyStatusCalculator.For(dep);

            return inventory;
        }
        catch (OperationCanceledException) when (repositoryRead.IsCancellationRequested
            && !cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning("Repository {RepoUrl} scan stopped: reading it took more than {Limit}", repoUrl,
                MaxRepositoryReadDuration);
            return FailedScan(ErrorCodes.ScanFailed, ErrorCodes.ScanFailureTimeout);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "Repository {RepoUrl} scan failed", repoUrl);
            return FailedScan(ErrorCodes.ScanFailed, ScanFailureCauses.Of(ex));
        }
    }

    public async Task<ScanOutcome> ReadInventoryAsync(Guid projectId, string repoUrl, string host,
        RepositoryFileListing listing, string? rootPath, RepositoryAccess? access,
        CancellationToken cancellationToken)
    {
        (List<ParsedManifest> parsed, InventoryGap? gap, ManifestReadReport manifests) =
            await ParseRepositoryManifestsAsync(projectId, repoUrl, host, listing, RepositoryScanPaths.NormalizeRootPath(rootPath), access, cancellationToken);

        (List<Dependency> dependencies, List<Runtime> runtimes) = InventoryMerger.Merge(parsed);

        return new ScanOutcome(dependencies, runtimes, null, parsed.Count, gap, Manifests: manifests);
    }

    private async Task<(List<ParsedManifest> Parsed, InventoryGap? Gap, ManifestReadReport Manifests)>
        ParseRepositoryManifestsAsync(Guid projectId, string repoUrl, string host, RepositoryFileListing listing,
            string? rootPath, RepositoryAccess? access, CancellationToken cancellationToken)
    {
        List<ManifestFile> discoveredManifests = DiscoverManifests(listing, rootPath);
        if (discoveredManifests.Count > MaxManifestFiles)
        {
            logger.LogWarning(
                "Repository {RepoUrl}: {Total} manifests detected, only the first {Max} are analyzed",
                repoUrl, discoveredManifests.Count, MaxManifestFiles);
        }

        using SemaphoreSlim throttle = new SemaphoreSlim(MaxConcurrentDownloads);
        ManifestReadReport report = new(rootPath, listing.Truncated);

        foreach (ManifestFile skipped in discoveredManifests.Skip(MaxManifestFiles)) report.MarkSkipped(skipped.Path);

        ParsedManifest?[] parsedManifests = await Task.WhenAll(discoveredManifests.Take(MaxManifestFiles)
            .Select(file => ParseManifestAsync(projectId, host, file, access, throttle, report,
                cancellationToken)));

        InventoryGap? gap = InventoryGapOf(report, discoveredManifests.Count);
        if (gap != null)
        {
            logger.LogWarning(
                "Repository {RepoUrl}: inventory incomplete (truncated listing, manifest cap or unreadable files)",
                repoUrl);
        }

        return (parsedManifests.OfType<ParsedManifest>().ToList(), gap, report);
    }

    private static ScanOutcome FailedScan(string errorCode, string? errorDetail = null) =>
        new(new List<Dependency>(), new List<Runtime>(), errorCode, ErrorDetail: errorDetail);

    private static List<ManifestFile> DiscoverManifests(RepositoryFileListing listing, string? rootPath) =>
        listing.Files
            .Select(f => (File: f, IsWorkflow: ManifestParserService.IsWorkflowFile(f.Url)))
            .Where(f => RepositoryScanPaths.IsInScope(f.File.Path, rootPath) || (rootPath != null && f.IsWorkflow))
            .Select(f => new ManifestFile(f.IsWorkflow ? ManifestParserService.WorkflowFileName : f.File.Name,
                f.File.Url, f.File.Path))
            .Where(f => f.Name == ManifestParserService.WorkflowFileName || ManifestParserService.IsManifest(f.Name))
            .OrderBy(f => ManifestParserService.ScanPriority(f.Name))
            .ToList();

    private async Task<ParsedManifest?> ParseManifestAsync(Guid projectId, string host, ManifestFile file,
        RepositoryAccess? access, SemaphoreSlim throttle, ManifestReadReport report,
        CancellationToken cancellationToken)
    {
        string? content;

        await throttle.WaitAsync(cancellationToken);
        try { content = await hostClient.FetchTextAsync(host, file.Url, access, cancellationToken); }
        catch (RepositoryFileTooLargeException)
        {
            report.MarkMalformed(file.Path);
            return null;
        }
        finally { throttle.Release(); }

        if (content == null)
        {
            report.MarkUnreachable(file.Path);
            return null;
        }

        try
        {
            ManifestParseOutcome outcome = parser.ParseReportingFailure(projectId, file.Name, content);

            if (outcome.Failure == null)
            {
                report.MarkRead(file.Path);
            }
            else
            {
                report.MarkMalformed(file.Path);
                logger.LogWarning(outcome.Failure, "Manifest {Path} is malformed, only its readable part is kept",
                    file.Path);
            }

            foreach (Dependency dependency in outcome.Dependencies) dependency.ManifestPath = file.Path;
            foreach (Runtime runtime in outcome.Runtimes) runtime.ManifestPath = file.Path;

            return new ParsedManifest(file.Name, RepositoryScanPaths.DirectoryOf(file.Path),
                ManifestParserService.IsLockFile(file.Name), outcome.Dependencies, outcome.Runtimes, outcome.Graph);
        }
        catch (Exception ex)
        {
            report.MarkMalformed(file.Path);
            logger.LogWarning(ex, "Manifest {File} could not be parsed and is ignored", file.Name);
            return null;
        }
    }

    private static List<Dependency> RegistryCandidates(IEnumerable<Dependency> dependencies) =>
        dependencies.Where(dependency => dependency.IsDirect).ToList();

    private const int MaxGapPathLength = 300;

    private static InventoryGap? InventoryGapOf(ManifestReadReport report, int discoveredManifests)
    {
        IReadOnlyCollection<string> unreachable = report.Unreachable;
        IReadOnlyCollection<string> malformed = report.Malformed;

        if (unreachable.Count > 0)
            return new InventoryGap(ErrorCodes.ScanInventoryUnreadableFile,
                FileDetail(unreachable, unreachable.Count + malformed.Count));

        if (report.ListingTruncated) return new InventoryGap(ErrorCodes.ScanInventoryTruncated);

        if (discoveredManifests > MaxManifestFiles)
            return new InventoryGap(ErrorCodes.ScanInventoryManifestCap,
                discoveredManifests.ToString(CultureInfo.InvariantCulture));

        return malformed.Count == 0
            ? null
            : new InventoryGap(ErrorCodes.ScanInventoryMalformedFile, FileDetail(malformed, malformed.Count));
    }

    private static string FileDetail(IReadOnlyCollection<string> files, int total)
    {
        string firstFile = files.Order(StringComparer.Ordinal).First();
        if (firstFile.Length > MaxGapPathLength) firstFile = $"…{firstFile[^MaxGapPathLength..]}";

        return total == 1 ? firstFile : $"{firstFile} (+{total - 1})";
    }
}
