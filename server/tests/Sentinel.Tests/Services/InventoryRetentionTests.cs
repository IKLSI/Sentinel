using FluentAssertions;
using Sentinel.Application.Scanning;
using Sentinel.Domain.Entities;

namespace Sentinel.Tests.Services;

public class InventoryRetentionTests
{
    [Fact]
    public void CompleteDependencies_ManifesteMalforme_ConserveSeulementSesEntrees()
    {
        ManifestReadReport manifests = new(null, false);
        manifests.MarkRead("web/package.json");
        manifests.MarkMalformed("api/package.json");
        List<Dependency> existing =
        [
            NewDependency("express", "4.0.0", "api/package.json"),
            NewDependency("retire", "1.0.0", "web/package.json"),
            NewDependency("fichier-supprime", "1.0.0", "old/package.json"),
        ];
        List<Dependency> scanned = [NewDependency("react", "19.0.0", "web/package.json")];

        IReadOnlyList<Dependency> completed =
            InventoryRetention.CompleteDependencies(existing, scanned, manifests);

        completed.Select(dependency => dependency.Name).Should().BeEquivalentTo("react", "express");
    }

    [Fact]
    public void CompleteDependencies_EntreeDejaRelue_NEstPasDupliquee()
    {
        ManifestReadReport manifests = new(null, false);
        manifests.MarkMalformed("package.json");
        List<Dependency> existing = [NewDependency("axios", "1.6.0", "package.json")];
        List<Dependency> scanned = [NewDependency("axios", "1.6.0", "package.json")];

        InventoryRetention.CompleteDependencies(existing, scanned, manifests).Should().Equal(scanned);
    }

    [Fact]
    public void CompleteDependencies_LockfileMalforme_PrefereLaVersionVerrouilleeConnue()
    {
        ManifestReadReport manifests = new(null, false);
        manifests.MarkRead("package.json");
        manifests.MarkMalformed("package-lock.json");
        Dependency locked = NewDependency("axios", "1.6.8", "package-lock.json");
        Dependency declared = NewDependency("axios", "1.6.0", "package.json");
        declared.IsVersionPinned = false;

        InventoryRetention.CompleteDependencies([locked], [declared], manifests).Should().Equal(locked);
    }

    [Fact]
    public void CompleteDependencies_ListingTronque_ConserveLesFichiersNonRelusDuPerimetre()
    {
        ManifestReadReport manifests = new("apps", true);
        manifests.MarkRead("apps/web/package.json");
        List<Dependency> existing =
        [
            NewDependency("express", "4.0.0", "apps/api/package.json"),
            NewDependency("retire", "1.0.0", "apps/web/package.json"),
            NewDependency("hors-perimetre", "1.0.0", "tools/package.json"),
        ];

        InventoryRetention.CompleteDependencies(existing, [], manifests)
            .Should().ContainSingle().Which.Name.Should().Be("express");
    }

    [Fact]
    public void CompleteRuntimes_OrigineInconnue_ConserveSeulementSiUnFichierManque()
    {
        Runtime unknownOrigin = new() { Name = "Node.js", Version = "20" };
        ManifestReadReport partial = new(null, false);
        partial.MarkMalformed("package.json");
        ManifestReadReport complete = new(null, false);
        complete.MarkRead("package.json");

        InventoryRetention.CompleteRuntimes([unknownOrigin], [], partial).Should().Equal(unknownOrigin);
        InventoryRetention.CompleteRuntimes([unknownOrigin], [], complete).Should().BeEmpty();
    }

    private static Dependency NewDependency(string name, string version, string manifestPath) => new()
    {
        Name = name,
        CurrentVersion = version,
        ManifestPath = manifestPath
    };
}
