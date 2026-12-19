using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Scanning;

internal static class InventoryMerger
{
    public static (List<Dependency> Dependencies, List<Runtime> Runtimes) Merge(List<ParsedManifest> parsed)
    {
        List<ParsedManifest> lockFiles = parsed.Where(manifest => manifest.IsLockFile).ToList();
        List<ParsedManifest> manifests = parsed.Where(manifest => !manifest.IsLockFile).ToList();

        foreach (ParsedManifest lockFile in lockFiles)
        {
            List<Dependency> coveredManifestDeps = manifests
                .Where(manifest => RepositoryScanPaths.Covers(lockFile.Directory, manifest.Directory))
                .SelectMany(manifest => manifest.Dependencies)
                .ToList();

            ApplyDeclaredTypes(lockFile.Dependencies, coveredManifestDeps);
            ApplyTransitiveDevTypes(lockFile, coveredManifestDeps);
            ApplyDirectness(lockFile, coveredManifestDeps);
        }

        return (MergeDependencies(lockFiles, manifests), MergeRuntimes(manifests));
    }

    private static List<Dependency> MergeDependencies(List<ParsedManifest> lockFiles, List<ParsedManifest> manifests)
    {
        List<LockedPackages> lockedPackages = lockFiles.Select(LockedPackages.Of).ToList();

        List<Dependency> unlockedManifestDeps = manifests
            .SelectMany(manifest => manifest.Dependencies
                .Where(dependency => !IsLocked(dependency, manifest.Directory, lockedPackages)))
            .ToList();

        return lockFiles.SelectMany(lockFile => lockFile.Dependencies)
            .Concat(unlockedManifestDeps)
            .GroupBy(d => (Identity: DependencyIdentity.Of(d), d.CurrentVersion))
            .Select(MostSignificantOccurrence)
            .ToList();
    }

    private static Dependency MostSignificantOccurrence(IEnumerable<Dependency> occurrences)
    {
        List<Dependency> candidates = occurrences.ToList();
        Dependency kept = candidates.OrderBy(d => d.Type).ThenByDescending(d => d.IsDirect).First();
        kept.IsDirect = candidates.Any(d => d.IsDirect);
        return kept;
    }

    private static List<Runtime> MergeRuntimes(List<ParsedManifest> manifests) =>
        manifests.SelectMany(manifest => manifest.Runtimes)
            .Where(r => !string.IsNullOrWhiteSpace(r.Version))
            .GroupBy(r => (Name: r.Name.ToLowerInvariant(), Version: r.Version.Trim()))
            .Select(g => g.OrderBy(r => r.IsMinimumConstraint).First())
            .OrderBy(r => r.Name, StringComparer.OrdinalIgnoreCase)
            .ThenBy(r => r.Version, StringComparer.OrdinalIgnoreCase)
            .ToList();

    private static void ApplyDeclaredTypes(List<Dependency> lockDeps, List<Dependency> manifestDeps)
    {
        if (lockDeps.Count == 0 || manifestDeps.Count == 0) return;

        Dictionary<(DependencyEcosystem, string), DependencyType> declaredTypes = manifestDeps
            .GroupBy(DependencyIdentity.Of)
            .ToDictionary(
                group => group.Key,
                group => group.Any(d => d.Type == DependencyType.Prod)
                    ? DependencyType.Prod
                    : DependencyType.Dev);

        foreach (Dependency dependency in lockDeps)
        {
            if (declaredTypes.TryGetValue(DependencyIdentity.Of(dependency), out DependencyType declared))
                dependency.Type = declared;
        }
    }

    private static void ApplyTransitiveDevTypes(ParsedManifest lockFile, List<Dependency> manifestDeps)
    {
        if (lockFile.Graph == null || manifestDeps.Count == 0) return;

        HashSet<string> productionRoots = RootNames(manifestDeps, DependencyType.Prod);
        HashSet<string> developmentRoots = RootNames(manifestDeps, DependencyType.Dev);

        HashSet<string> productionReachable = lockFile.Graph.ReachableFrom(SeedsOf(lockFile, productionRoots));
        HashSet<string> developmentReachable = lockFile.Graph.ReachableFrom(SeedsOf(lockFile, developmentRoots));

        if (productionRoots.Count > 0 && productionReachable.Count == 0) return;

        foreach (Dependency dependency in lockFile.Dependencies)
        {
            string node = LockGraph.NodeId(dependency.Name, dependency.CurrentVersion);

            if (developmentReachable.Contains(node) && !productionReachable.Contains(node))
                dependency.Type = DependencyType.Dev;
        }
    }

    private static HashSet<string> RootNames(List<Dependency> manifestDeps, DependencyType type) => manifestDeps
        .Where(d => d.Ecosystem == DependencyEcosystem.Npm && d.Type == type)
        .Select(d => d.Name)
        .ToHashSet(StringComparer.Ordinal);

    private static List<string> SeedsOf(ParsedManifest lockFile, HashSet<string> rootNames) => lockFile.Dependencies
        .Where(d => rootNames.Contains(d.Name))
        .Select(d => LockGraph.NodeId(d.Name, d.CurrentVersion))
        .ToList();

    private static void ApplyDirectness(ParsedManifest lockFile, List<Dependency> manifestDeps)
    {
        HashSet<DependencyEcosystem> declaredEcosystems = manifestDeps.Select(d => d.Ecosystem).ToHashSet();
        HashSet<(DependencyEcosystem, string)> directKeys = manifestDeps
            .Where(d => d.IsDirect)
            .Select(DependencyIdentity.Of)
            .ToHashSet();
        bool keepsParserDirectness = ManifestParserService.ReportsDirectness(lockFile.FileName);

        foreach (Dependency dependency in lockFile.Dependencies)
        {
            if (declaredEcosystems.Contains(dependency.Ecosystem))
                dependency.IsDirect = directKeys.Contains(DependencyIdentity.Of(dependency));
            else if (!keepsParserDirectness)
                dependency.IsDirect = false;
        }
    }

    private static bool IsLocked(Dependency dependency, string manifestDirectory,
        List<LockedPackages> lockedPackages) =>
        lockedPackages.Any(locked => RepositoryScanPaths.Covers(locked.Directory, manifestDirectory)
            && locked.Contains(dependency));

    private sealed record LockedPackages(string Directory, HashSet<(DependencyEcosystem, string)> Packages)
    {
        public static LockedPackages Of(ParsedManifest lockFile) => new(lockFile.Directory,
            lockFile.Dependencies.Select(DependencyIdentity.Of).ToHashSet());

        public bool Contains(Dependency dependency) => Packages.Contains(DependencyIdentity.Of(dependency));
    }
}
