using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Sentinel.API.Extensions;

namespace Sentinel.Tests.Configuration;

public class SettingsValidationTests
{
    private sealed class StubEnvironment : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = Environments.Production;
        public string ApplicationName { get; set; } = "Sentinel.Tests";
        public string ContentRootPath { get; set; } = AppContext.BaseDirectory;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }

    private static Dictionary<string, string?> CompleteConfiguration() => new()
    {
        ["Jwt:Secret"] = "une-cle-de-test-suffisamment-longue-1234567890",
        ["Email:Host"] = "smtp.example.fr",
        ["Email:FromAddress"] = "no-reply@example.fr",
        ["Frontend:BaseUrl"] = "https://sentinel.example.fr",
        ["Support:Email"] = "support@example.fr"
    };

    private static async Task<IReadOnlyList<string>> ValidationFailures(string environmentName, Dictionary<string, string?> values)
    {
        IConfiguration configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(values)
            .Build();

        ServiceCollection services = new ServiceCollection();
        services.AddSettings(configuration, new StubEnvironment { EnvironmentName = environmentName });

        IAsyncStartupValidator validator = services.BuildServiceProvider().GetRequiredService<IAsyncStartupValidator>();

        try
        {
            await validator.ValidateAsync(CancellationToken.None);
            return [];
        }
        catch (AggregateException aggregate)
        {
            return aggregate.InnerExceptions.Select(exception => exception.Message).ToList();
        }
        catch (OptionsValidationException exception)
        {
            return [exception.Message];
        }
    }

    [Fact]
    public async Task Production_WithEmptyConfiguration_ReportsMissingSecrets()
    {
        IReadOnlyList<string> failures = await ValidationFailures(Environments.Production, []);

        failures.Should().Contain(failure => failure.Contains("Email:Host is required in the configuration"));
    }

    [Fact]
    public async Task Production_WithoutSupportEmail_DoesNotBlockStartup()
    {
        Dictionary<string, string?> values = CompleteConfiguration();
        values.Remove("Support:Email");

        (await ValidationFailures(Environments.Production, values)).Should().BeEmpty();
    }

    [Fact]
    public async Task MalformedSupportEmail_IsRejected()
    {
        Dictionary<string, string?> values = CompleteConfiguration();
        values["Support:Email"] = "pas-une-adresse";

        (await ValidationFailures(Environments.Production, values))
            .Should().Contain(failure => failure.Contains("Support:Email must be a valid email address"));
    }

    [Fact]
    public async Task Development_WithEmptyConfiguration_ReportsNothing()
    {
        (await ValidationFailures(Environments.Development, [])).Should().BeEmpty();
    }

    [Fact]
    public async Task Production_WithCompleteConfiguration_ReportsNothing()
    {
        (await ValidationFailures(Environments.Production, CompleteConfiguration())).Should().BeEmpty();
    }

    [Fact]
    public async Task Production_WithLoopbackFrontendUrl_IsRejected()
    {
        Dictionary<string, string?> values = CompleteConfiguration();
        values["Frontend:BaseUrl"] = "http://localhost:3000";

        (await ValidationFailures(Environments.Production, values))
            .Should().Contain(failure => failure.Contains("Frontend:BaseUrl is required outside development"));
    }

    [Fact]
    public async Task Development_WithOutOfRangeTokenExpiration_IsStillRejected()
    {
        Dictionary<string, string?> values = new() { ["Jwt:AccessTokenExpirationMinutes"] = "0" };

        (await ValidationFailures(Environments.Development, values))
            .Should().Contain(failure => failure.Contains("Jwt:AccessTokenExpirationMinutes"));
    }
}
