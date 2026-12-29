using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Suppressions;
using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Integration;

[Collection(PostgresCollection.Name)]
public class ProjectHealthRecalculatorTests
{
    private readonly PostgresFixture _fixture;

    public ProjectHealthRecalculatorTests(PostgresFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task RecalculateAsync_AvecUneExceptionActive_SortLaFailleDesCompteurs()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        Project project = scope.NewProject();
        project.InventoryCounts = new ProjectInventoryCounts { Dependencies = 1, Vulnerabilities = 1 };
        Dependency dependency = scope.NewDependency(project.Id);
        dependency.Status = DependencyStatus.Vulnerable;
        Vulnerability vulnerability = scope.NewVulnerability(dependency.Id);
        await scope.SeedAsync(scope.NewOrganization(), project, dependency, vulnerability,
            new VulnerabilitySuppression
            {
                OrganizationId = scope.OrganizationId,
                ProjectId = project.Id,
                FindingKey = FindingKeys.ForVulnerability(dependency, vulnerability),
                Reason = SuppressionReason.RiskAccepted
            });

        await new ProjectHealthRecalculator(scope.Projects, scope.Suppressions)
            .RecalculateAsync(scope.OrganizationId, project.Id, TestContext.Current.CancellationToken);

        Project reloaded = await scope.Context.Projects.AsNoTracking()
            .FirstAsync(p => p.Id == project.Id, TestContext.Current.CancellationToken);

        reloaded.InventoryCounts.Dependencies.Should().Be(1);
        reloaded.InventoryCounts.Vulnerabilities.Should().Be(0);
        reloaded.InventoryCounts.VulnerableDependencies.Should().Be(0);
    }
}
