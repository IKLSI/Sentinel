using FluentAssertions;
using Sentinel.Application.Common;
using Sentinel.Application.Projects.Search;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Integration;

[Collection(PostgresCollection.Name)]
public class ProjectSearchServiceTests
{
    private readonly PostgresFixture _fixture;

    public ProjectSearchServiceTests(PostgresFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task ExecuteAsync_TrouveLesProjetsParNomOuParDependanceAvecLesLibrairiesDetectees()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        Project api = NewProject(scope, "api");
        Project lodashTools = NewProject(scope, "lodash-tools");
        Project web = NewProject(scope, "web");
        await scope.SeedAsync(scope.NewOrganization(), api, lodashTools, web,
            NewDependency(api, "lodash", "4.17.15", DependencyStatus.Vulnerable),
            NewDependency(api, "lodash.merge", "4.6.2", DependencyStatus.UpToDate),
            NewDependency(web, "react", "19.0.0", DependencyStatus.UpToDate));

        Result<List<ProjectSearchMatchDto>> result = await Search(scope, "LODASH");

        result.Value!.Select(match => match.ProjectId).Should().BeEquivalentTo([api.Id, lodashTools.Id]);
        ProjectSearchMatchDto apiMatch = result.Value!.Single(match => match.ProjectId == api.Id);
        apiMatch.DependencyMatchCount.Should().Be(2);
        apiMatch.Dependencies.Select(dependency => dependency.Name).Should().Equal("lodash", "lodash.merge");
        result.Value!.Single(match => match.ProjectId == lodashTools.Id).Dependencies.Should().BeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_TraiteLesJokersLikeCommeDuTexte()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        Project underscored = NewProject(scope, "mon_api");
        Project plain = NewProject(scope, "monxapi");
        await scope.SeedAsync(scope.NewOrganization(), underscored, plain);

        Result<List<ProjectSearchMatchDto>> result = await Search(scope, "n_a");

        result.Value!.Select(match => match.ProjectId).Should().Equal(underscored.Id);
    }

    [Fact]
    public async Task ExecuteAsync_NeChercheDansLesDependancesQuAPartirDeDeuxCaracteres()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        Project web = NewProject(scope, "web");
        await scope.SeedAsync(scope.NewOrganization(), web,
            NewDependency(web, "react", "19.0.0", DependencyStatus.UpToDate));

        Result<List<ProjectSearchMatchDto>> result = await Search(scope, "r");

        result.Value!.Should().BeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_IgnoreLesDependancesDUneAutreOrganisation()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        Organization foreignOrganization = scope.NewOrganization(Guid.NewGuid());
        Project foreign = new Project { OrganizationId = foreignOrganization.Id, Name = "foreign" };
        await scope.SeedAsync(scope.NewOrganization());
        await scope.SeedAsSystemAsync(foreignOrganization, foreign,
            NewDependency(foreign, "lodash", "4.17.21", DependencyStatus.UpToDate));

        Result<List<ProjectSearchMatchDto>> result = await Search(scope, "lodash");

        result.Value!.Should().BeEmpty();
    }

    private static Task<Result<List<ProjectSearchMatchDto>>> Search(PostgresScope scope, string query) =>
        new ProjectSearchService(scope.Projects, new DependencyRepository(scope.Context), scope.Tenant,
                new ProjectSearchValidator())
            .ExecuteAsync(new ProjectSearchModel { Q = query }, TestContext.Current.CancellationToken);

    private static Project NewProject(PostgresScope scope, string name) => new()
    {
        OrganizationId = scope.OrganizationId,
        Name = name
    };

    private static Dependency NewDependency(Project project, string name, string version,
        DependencyStatus status) => new()
    {
        ProjectId = project.Id,
        OrganizationId = project.OrganizationId,
        Name = name,
        CurrentVersion = version,
        Status = status
    };
}
