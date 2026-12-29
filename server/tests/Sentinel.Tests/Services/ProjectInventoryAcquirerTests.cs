using FluentAssertions;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Sentinel.Application.Scanning;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Git;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class ProjectInventoryAcquirerTests
{
    private const string HeadSha = "sha-1";

    [Fact]
    public async Task AcquireAsync_SeulManifesteMalforme_ConserveLInventaireEtResteFiable()
    {
        using TestScope scope = new();
        Project project = await SeedCoveredProjectAsync(scope, "sha-0", ManifestParserService.Version);

        InventoryAcquisition acquisition = await AcquireAsync(scope, project, new ManifestHost("{ not json"));

        acquisition.InventoryReliable.Should().BeTrue();
        acquisition.Gap!.Code.Should().Be(ErrorCodes.ScanInventoryMalformedFile);
        acquisition.ScannedCommitSha.Should().BeNull();
        (await InventoryOfAsync(scope)).Should().Equal("axios");
    }

    [Fact]
    public async Task AcquireAsync_FichierInjoignable_ConserveLInventaireSansEtreFiable()
    {
        using TestScope scope = new();
        Project project = await SeedCoveredProjectAsync(scope, "sha-0", ManifestParserService.Version);

        InventoryAcquisition acquisition = await AcquireAsync(scope, project, new ManifestHost(null));

        acquisition.InventoryReliable.Should().BeFalse();
        acquisition.KeepExistingInventory.Should().BeTrue();
        acquisition.Gap!.Code.Should().Be(ErrorCodes.ScanInventoryUnreadableFile);
        (await InventoryOfAsync(scope)).Should().Equal("axios");
    }

    [Theory]
    [InlineData(ManifestParserService.Version, true)]
    [InlineData(ManifestParserService.Version - 1, false)]
    public async Task AcquireAsync_CommitInchange_NeRelitQueSiLesParseursOntEvolue(int scannedParserVersion,
        bool expectedUnchanged)
    {
        using TestScope scope = new();
        Project project = await SeedCoveredProjectAsync(scope, HeadSha, scannedParserVersion);

        InventoryAcquisition acquisition = await AcquireAsync(scope, project,
            new ManifestHost("""{ "dependencies": { "axios": "1.6.0" } }"""));

        acquisition.RepositoryUnchanged.Should().Be(expectedUnchanged);
        acquisition.InventoryReplaced.Should().Be(!expectedUnchanged);
    }

    private static async Task<Project> SeedCoveredProjectAsync(TestScope scope, string scannedSha, int parserVersion)
    {
        Project project = new()
        {
            OrganizationId = scope.OrganizationId,
            Name = "Projet de test",
            RepositoryUrl = "https://github.com/acme/app",
            RepositoryType = RepositoryType.GitHub,
            Coverage = ScanCoverage.Covered,
            LastScannedCommitSha = scannedSha,
            LastScannedParserVersion = parserVersion,
            Dependencies =
            [
                new Dependency
                {
                    OrganizationId = scope.OrganizationId,
                    Name = "axios",
                    CurrentVersion = "1.6.0",
                    ManifestPath = "package.json"
                },
            ]
        };
        await scope.SeedAsync(scope.NewOrganization(), project);

        return project;
    }

    private static async Task<InventoryAcquisition> AcquireAsync(TestScope scope, Project project, ManifestHost host)
    {
        RepositoryScannerService scanner = new(host, new ManifestParserService(),
            new RegistryMetadataApplier(new NoopRegistry()), NullLogger<RepositoryScannerService>.Instance);
        ProjectInventoryWriter writer = new(new DependencyRepository(scope.Context),
            new VulnerabilityRepository(scope.Context), new RuntimeRepository(scope.Context),
            new TransactionlessUnitOfWorkManager(scope.UnitOfWorkManager));
        ProjectInventoryAcquirer acquirer = new(scanner, writer, scope.Organizations,
            new TokenProtector(new EphemeralDataProtectionProvider(), NullLogger<TokenProtector>.Instance),
            NullLogger<ProjectInventoryAcquirer>.Instance);

        return await acquirer.AcquireAsync(project, TestContext.Current.CancellationToken);
    }

    private static Task<List<string>> InventoryOfAsync(TestScope scope) =>
        scope.Context.Set<Dependency>().AsNoTracking().Select(dependency => dependency.Name)
            .ToListAsync(TestContext.Current.CancellationToken);

    private sealed class TransactionlessUnitOfWorkManager(IUnitOfWorkManager inner) : IUnitOfWorkManager
    {
        public IUnitOfWork NewUnitOfWork() => inner.NewUnitOfWork();

        public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> operation,
            CancellationToken cancellationToken)
        {
            using IUnitOfWork unitOfWork = NewUnitOfWork();
            await operation(cancellationToken);
            await unitOfWork.CommitAsync(cancellationToken);
        }
    }

    private sealed class NoopRegistry : IDependencyRegistryClient
    {
        public Task<IReadOnlyDictionary<RegistryPackageQuery, RegistryPackageMetadata>> GetMetadataAsync(
            IReadOnlyCollection<RegistryPackageQuery> packages, CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyDictionary<RegistryPackageQuery, RegistryPackageMetadata>>(
                new Dictionary<RegistryPackageQuery, RegistryPackageMetadata>());
    }

    private sealed class ManifestHost(string? content) : IRepositoryHostClient
    {
        public Task<string?> GetHeadCommitAsync(string host, string owner, string repo, RepositoryAccess? access,
            string? branch, CancellationToken cancellationToken) => Task.FromResult<string?>(HeadSha);

        public Task<RepositoryFileListing> ListFilesAsync(string host, string owner, string repo,
            RepositoryAccess? access, string? commitSha, CancellationToken cancellationToken) =>
            Task.FromResult(new RepositoryFileListing(
                [("package.json", "https://host/package.json", "package.json")], false));

        public Task<string?> FetchTextAsync(string host, string url, RepositoryAccess? access,
            CancellationToken cancellationToken) => Task.FromResult(content);

        public Task<RepositoryListing> ListUserRepositoriesAsync(string token, string platform,
            GitLabInstance gitLab, CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<(string Id, string Login)?> GetAuthenticatedAccountAsync(string token, string platform,
            GitLabInstance gitLab, CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<RepositoryBranchListing?> ListBranchesAsync(string host, string owner, string repo,
            RepositoryAccess? access, CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<List<string>?> ListTagsAsync(string host, string owner, string repo, RepositoryAccess? access,
            CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<RepositoryComparison?> CompareAsync(string host, string owner, string repo,
            RepositoryAccess? access, string baseReference, string headReference,
            CancellationToken cancellationToken) => throw new NotSupportedException();

        public string? FileUrl(string host, string owner, string repo, RepositoryAccess? access, string path,
            string reference) => throw new NotSupportedException();

        public Task<string?> FindMergeRequestUrlAsync(string host, string owner, string repo,
            RepositoryAccess access, string sourceBranch, CancellationToken cancellationToken) =>
            throw new NotSupportedException();
    }
}
