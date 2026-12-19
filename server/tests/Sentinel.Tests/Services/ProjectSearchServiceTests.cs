using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Common;
using Sentinel.Application.Projects.Search;
using Sentinel.Infrastructure.Data;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class ProjectSearchServiceTests
{
    private const string UnusedConnectionString =
        "Host=localhost;Database=sentinel_translation_check;Username=none;Password=none";

    [Fact]
    public void DependencySearchByName_SeTraduitEnIlikeSql()
    {
        using SentinelContext context = new SentinelContext(
            new DbContextOptionsBuilder<SentinelContext>().UseNpgsql(UnusedConnectionString).Options,
            new FakeTenantContext(),
            new FakeSystemScope());

        string sql = new DependencyRepository(context).SearchByName(Guid.NewGuid(), "Lodash", 50).ToQueryString();

        sql.Should().Contain("ILIKE");
        sql.Should().Contain("LIMIT");
    }

    [Fact]
    public void ProjectSearchByName_EchappeLesJokersAvecLAntislash()
    {
        using SentinelContext context = new SentinelContext(
            new DbContextOptionsBuilder<SentinelContext>().UseNpgsql(UnusedConnectionString).Options,
            new FakeTenantContext(),
            new FakeSystemScope());

        string sql = new ProjectRepository(context).IdsByHealthRankMatching(Guid.NewGuid(), "n_a", []).ToQueryString();

        sql.Should().Contain("ESCAPE '\\'");
    }

    [Fact]
    public async Task ExecuteAsync_QuandLaRechercheDepasseLaLimite_RetourneInvalide()
    {
        using TestScope scope = new TestScope();

        Result<List<ProjectSearchMatchDto>> result =
            await Search(scope, new string('a', ProjectSearchValidator.MaxLength + 1));

        result.Status.Should().Be(ResultStatus.Invalid);
    }

    private static Task<Result<List<ProjectSearchMatchDto>>> Search(TestScope scope, string query) =>
        new ProjectSearchService(scope.Projects, new DependencyRepository(scope.Context), scope.Tenant,
                new ProjectSearchValidator())
            .ExecuteAsync(new ProjectSearchModel { Q = query }, TestContext.Current.CancellationToken);
}
