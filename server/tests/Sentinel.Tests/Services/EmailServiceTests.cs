using FluentAssertions;
using MailKit.Security;
using Microsoft.Extensions.Logging.Abstractions;
using MimeKit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Email;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class EmailServiceTests
{
    [Fact]
    public void SocketOptionsFor_ImplicitTlsPort_ConnectsOverTls()
    {
        EmailService.SocketOptionsFor(465).Should().Be(SecureSocketOptions.SslOnConnect);
    }

    [Theory]
    [InlineData(587)]
    [InlineData(25)]
    public void SocketOptionsFor_SubmissionPorts_RequireStartTls(int port)
    {
        EmailService.SocketOptionsFor(port).Should().Be(SecureSocketOptions.StartTls);
    }

    [Fact]
    public void BuildVulnerabilityAlerts_SeveralRecipients_RendersOncePerCultureAndAddressesEachRecipient()
    {
        CountingLocalizer localizer = new(TestLocalizer.Create());
        EmailService service = new(Microsoft.Extensions.Options.Options.Create(new EmailSettings
        {
            Host = "smtp.example.test",
            FromAddress = "noreply@example.test",
            FromName = "Sentinel"
        }), localizer, NullLogger<EmailService>.Instance);
        EmailRecipient[] recipients =
        [
            new("alice@example.test", "fr-FR"),
            new("bob@example.test", "en-US"),
            new("carol@example.test", "fr-FR")
        ];
        VulnerabilityAlertEntry[] entries =
        [
            new("CVE-2026-0001", "lodash", VulnerabilitySeverity.Critical, 9.8m, "4.17.21"),
            new("CVE-2026-0002", "axios", VulnerabilitySeverity.Low, 3.1m, null)
        ];

        IReadOnlyList<MimeMessage> messages = service.BuildVulnerabilityAlerts(recipients, "api", "Acme",
            "https://app.example.test/projects/1", false, entries);

        messages.Select(message => message.To.Mailboxes.Single().Address)
            .Should().Equal("alice@example.test", "bob@example.test", "carol@example.test");
        localizer.Calls("emails.vuln_alert.subject_new").Should().Be(2);
        messages[0].HtmlBody.Should().Be(messages[2].HtmlBody).And.Contain("lodash").And.Contain("CVE-2026-0002");
        messages[1].Subject.Should().NotBe(messages[0].Subject);
    }

    private sealed class CountingLocalizer(ILocalizer inner) : ILocalizer
    {
        private readonly Dictionary<string, int> _calls = [];

        public int Calls(string key) => _calls.GetValueOrDefault(key);

        public string Get(string culture, string key)
        {
            Count(key);
            return inner.Get(culture, key);
        }

        public string Get(string culture, string key, IReadOnlyDictionary<string, string> parameters)
        {
            Count(key);
            return inner.Get(culture, key, parameters);
        }

        private void Count(string key) => _calls[key] = _calls.GetValueOrDefault(key) + 1;
    }
}
