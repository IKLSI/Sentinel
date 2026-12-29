using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Scanning;

public static class InventoryRetention
{
    public static IReadOnlyList<Dependency> CompleteDependencies(IReadOnlyList<Dependency> existing,
        IReadOnlyList<Dependency> scanned, ManifestReadReport manifests)
    {
        HashSet<((DependencyEcosystem, string), string)> scannedVersions = scanned.Select(VersionKeyOf).ToHashSet();

        List<Dependency> retained = existing
            .Where(dependency => manifests.LeftUnread(dependency.ManifestPath)
                && !scannedVersions.Contains(VersionKeyOf(dependency)))
            .ToList();

        if (retained.Count == 0) return scanned;

        ILookup<(DependencyEcosystem, string), string> retainedLockDirectories = retained
            .Where(dependency => ManifestParserService.IsLockFile(Path.GetFileName(dependency.ManifestPath!)))
            .ToLookup(DependencyIdentity.Of, dependency => RepositoryScanPaths.DirectoryOf(dependency.ManifestPath!));

        return
        [
            .. scanned.Where(dependency => !IsLockedByRetained(dependency, retainedLockDirectories)),
            .. retained,
        ];
    }

    public static IReadOnlyList<Runtime> CompleteRuntimes(IReadOnlyList<Runtime> existing,
        IReadOnlyList<Runtime> scanned, ManifestReadReport manifests)
    {
        HashSet<(string, string)> scannedVersions = scanned.Select(VersionKeyOf).ToHashSet();

        return
        [
            .. scanned,
            .. existing.Where(runtime => (runtime.ManifestPath == null
                    ? manifests.HasUnread
                    : manifests.LeftUnread(runtime.ManifestPath))
                && !scannedVersions.Contains(VersionKeyOf(runtime))),
        ];
    }

    private static bool IsLockedByRetained(Dependency dependency,
        ILookup<(DependencyEcosystem, string), string> retainedLockDirectories) =>
        !dependency.IsVersionPinned
        && dependency.ManifestPath is { } manifestPath
        && retainedLockDirectories[DependencyIdentity.Of(dependency)]
            .Any(directory => RepositoryScanPaths.Covers(directory, RepositoryScanPaths.DirectoryOf(manifestPath)));

    private static ((DependencyEcosystem, string), string) VersionKeyOf(Dependency dependency) =>
        (DependencyIdentity.Of(dependency), dependency.CurrentVersion);

    private static (string, string) VersionKeyOf(Runtime runtime) =>
        (runtime.Name.ToUpperInvariant(), runtime.Version.Trim());
}
