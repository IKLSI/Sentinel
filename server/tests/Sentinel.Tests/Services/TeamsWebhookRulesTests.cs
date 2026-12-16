using FluentAssertions;
using Sentinel.Domain.Notifications;

namespace Sentinel.Tests.Services;

public class TeamsWebhookRulesTests
{
    [Theory]
    [InlineData("https://prod-12.westeurope.logic.azure.com/workflows/abc/triggers/manual/paths/invoke?sig=x")]
    [InlineData("https://contoso.webhook.office.com/webhookb2/abc")]
    [InlineData("https://abc.12.environment.api.powerplatform.com/powerautomate/automations/direct/workflows/x")]
    public void IsValid_UrlHttpsDunDomaineTeams_RetourneVrai(string url)
    {
        TeamsWebhookRules.IsValid(url).Should().BeTrue();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("pas une url")]
    [InlineData("http://prod-12.westeurope.logic.azure.com/workflows/abc")]
    [InlineData("https://evil.example.com/workflows/abc")]
    [InlineData("https://logic.azure.com.evil.example.com/workflows/abc")]
    [InlineData("https://169.254.169.254/latest/meta-data")]
    [InlineData("https://user:pass@prod-12.westeurope.logic.azure.com/workflows/abc")]
    [InlineData("https://prod-12.westeurope.logic.azure.com:8443/workflows/abc")]
    public void IsValid_UrlNonAutorisee_RetourneFaux(string? url)
    {
        TeamsWebhookRules.IsValid(url).Should().BeFalse();
    }

    [Fact]
    public void IsValid_UrlTropLongue_RetourneFaux()
    {
        string url = "https://prod-12.westeurope.logic.azure.com/" + new string('a', TeamsWebhookRules.MaxLength);

        TeamsWebhookRules.IsValid(url).Should().BeFalse();
    }
}
