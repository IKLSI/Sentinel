using FluentAssertions;
using Sentinel.Application.Common;
using Sentinel.Application.Settings.DisconnectIntegration;
using Sentinel.Domain.Entities;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class IntegrationDisconnectServiceTests
{
    [Fact]
    public async Task ExecuteAsync_GitHub_EffaceSeulementLeJetonGitHub()
    {
        using TestScope scope = new TestScope();
        await SeedConnectedOrganizationAsync(scope);

        Result result = await NewSut(scope).ExecuteAsync(RepositoryType.GitHub, CancellationToken.None);

        result.Status.Should().Be(ResultStatus.NoContent);
        Organization organization = scope.Context.Organizations.Single();
        organization.GithubToken.Should().BeNull();
        organization.GitlabToken.Should().Be("gitlab-protege");
    }

    [Fact]
    public async Task ExecuteAsync_GitLab_EffaceLeJetonEtConserveLInstance()
    {
        using TestScope scope = new TestScope();
        await SeedConnectedOrganizationAsync(scope);

        Result result = await NewSut(scope).ExecuteAsync(RepositoryType.GitLab, CancellationToken.None);

        result.Status.Should().Be(ResultStatus.NoContent);
        Organization organization = scope.Context.Organizations.Single();
        organization.GitlabToken.Should().BeNull();
        organization.GitlabBaseUrl.Should().Be("https://gitlab.example.com");
        organization.GithubToken.Should().Be("github-protege");
    }

    [Fact]
    public async Task ExecuteAsync_SansTenant_RenvoieUnauthorized()
    {
        using TestScope scope = new TestScope();
        scope.Tenant.OrganizationId = null;

        Result result = await NewSut(scope).ExecuteAsync(RepositoryType.GitHub, CancellationToken.None);

        result.Status.Should().Be(ResultStatus.Unauthorized);
    }

    private static async Task SeedConnectedOrganizationAsync(TestScope scope)
    {
        Organization organization = scope.NewOrganization();
        organization.GithubToken = "github-protege";
        organization.GitlabToken = "gitlab-protege";
        organization.GitlabBaseUrl = "https://gitlab.example.com";

        await scope.SeedAsync(organization);
    }

    private static IntegrationDisconnectService NewSut(TestScope scope) =>
        new(scope.Organizations, scope.CommitScopeFactory, new FakeAuditLogService(), new NoopRealtimeNotifier(),
            scope.Tenant);
}
