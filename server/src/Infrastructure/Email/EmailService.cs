using System.Collections.Concurrent;
using System.Globalization;
using System.Net;
using System.Reflection;
using System.Text.RegularExpressions;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Email;

public partial class EmailService(
    IOptions<EmailSettings> emailOptions,
    ILocalizer localizer,
    ILogger<EmailService> logger) : IEmailService
{
    private const int ImplicitTlsPort = 465;
    private const int MaxAlertRows = 15;

    private static readonly ConcurrentDictionary<string, string> Templates = new(StringComparer.OrdinalIgnoreCase);

    private readonly EmailSettings _settings = emailOptions.Value;

    public async Task SendInvitationAsync(UserInvitation invitation, string rawToken, string organizationName, string invitedByName, string frontendBaseUrl, string culture,
        CancellationToken cancellationToken)
    {
        string acceptUrl  = FrontendLinks.AcceptInvitation(frontendBaseUrl, rawToken);
        string roleLabel = invitation.Role == UserRole.Admin
            ? Text(culture, "emails.role.admin")
            : Text(culture, "emails.role.developer");
        string roleColor = invitation.Role == UserRole.Admin ? "#dc2626" : "#4f46e5";
        string roleBg    = invitation.Role == UserRole.Admin ? "#fef2f2" : "#eef2ff";

        string html = RenderTemplate("invitation.html", culture, new Dictionary<string, string>
        {
            ["{{EMAIL}}"]        = invitation.Email,
            ["{{INVITED_BY}}"]   = invitedByName,
            ["{{ORGANIZATION}}"] = organizationName,
            ["{{ROLE_LABEL}}"]   = roleLabel,
            ["{{ROLE_COLOR}}"]   = roleColor,
            ["{{ROLE_BG}}"]      = roleBg,
            ["{{ACCEPT_URL}}"]   = acceptUrl
        });

        MimeMessage message = BuildMessage(invitation.Email,
            Text(culture, "emails.invitation.subject",
                new Dictionary<string, string> { ["organization"] = organizationName }),
            html,
            Text(culture, "emails.invitation.text_body", new Dictionary<string, string>
            {
                ["organization"] = organizationName,
                ["invitedBy"] = invitedByName,
                ["role"] = roleLabel,
                ["url"] = acceptUrl
            }));

        await SendAsync(message, invitation.Email, "Invitation email", cancellationToken);
    }

    public async Task SendExistingAccountNoticeAsync(string email, string frontendBaseUrl, string culture,
        CancellationToken cancellationToken)
    {
        string loginUrl = FrontendLinks.Login(frontendBaseUrl);

        string html = RenderTemplate("invitation-existing-account.html", culture, new Dictionary<string, string>
        {
            ["{{EMAIL}}"]     = email,
            ["{{LOGIN_URL}}"] = loginUrl
        });

        MimeMessage message = BuildMessage(email, Text(culture, "emails.existing_account.subject"), html,
            Text(culture, "emails.existing_account.text_body", new Dictionary<string, string>
            {
                ["email"] = email,
                ["url"] = loginUrl
            }));

        await SendAsync(message, email, "Existing account notification", cancellationToken);
    }

    public async Task SendPasswordResetAsync(string email, string resetToken, string frontendBaseUrl, string culture,
        CancellationToken cancellationToken)
    {
        string resetUrl = FrontendLinks.ResetPassword(frontendBaseUrl, resetToken);

        string html = RenderTemplate("password-reset.html", culture, new Dictionary<string, string>
        {
            ["{{EMAIL}}"]     = email,
            ["{{RESET_URL}}"] = resetUrl
        });

        MimeMessage message = BuildMessage(email, Text(culture, "emails.password_reset.subject"), html,
            Text(culture, "emails.password_reset.text_body", new Dictionary<string, string> { ["url"] = resetUrl }));

        await SendAsync(message, email, "Password reset email", cancellationToken);
    }

    public async Task SendEmailVerificationAsync(string email, string verificationToken, string frontendBaseUrl, string culture,
        CancellationToken cancellationToken)
    {
        string verifyUrl = FrontendLinks.VerifyEmail(frontendBaseUrl, verificationToken);

        string html = RenderTemplate("email-verification.html", culture, new Dictionary<string, string>
        {
            ["{{EMAIL}}"]      = email,
            ["{{VERIFY_URL}}"] = verifyUrl
        });

        MimeMessage message = BuildMessage(email, Text(culture, "emails.verification.subject"), html,
            Text(culture, "emails.verification.text_body", new Dictionary<string, string> { ["url"] = verifyUrl }));

        await SendAsync(message, email, "Verification email", cancellationToken);
    }

    public async Task SendAccountSuspendedAsync(string email, string organizationName, string culture,
        CancellationToken cancellationToken)
    {
        string html = RenderTemplate("account-suspended.html", culture, new Dictionary<string, string>
        {
            ["{{ORGANIZATION}}"] = organizationName
        });

        Dictionary<string, string> organizationValues = new() { ["organization"] = organizationName };

        MimeMessage message = BuildMessage(email, Text(culture, "emails.account_suspended.subject", organizationValues),
            html, Text(culture, "emails.account_suspended.text_body", organizationValues));

        await SendAsync(message, email, "Account suspension email", cancellationToken);
    }

    public async Task SendVulnerabilityAlertAsync(IReadOnlyList<EmailRecipient> recipients, string projectName, string organizationName, string projectUrl, bool isFirstScan, IReadOnlyList<VulnerabilityAlertEntry> newVulns,
        CancellationToken cancellationToken)
    {
        IReadOnlyList<MimeMessage> messages = BuildVulnerabilityAlerts(recipients, projectName, organizationName,
            projectUrl, isFirstScan, newVulns);

        if (messages.Count == 0) return;

        using SmtpClient client = await ConnectAsync(cancellationToken);

        for (int index = 0; index < messages.Count; index++)
        {
            await client.SendAsync(new SmtpSendRequest(messages[index]), cancellationToken);

            logger.LogInformation("Vulnerability alert sent to {Email} for project {Project}",
                MaskEmail(recipients[index].Email), projectName);
        }

        await client.DisconnectAsync(true, cancellationToken);
    }

    internal IReadOnlyList<MimeMessage> BuildVulnerabilityAlerts(IReadOnlyList<EmailRecipient> recipients,
        string projectName, string organizationName, string projectUrl, bool isFirstScan,
        IReadOnlyList<VulnerabilityAlertEntry> newVulns)
    {
        Dictionary<VulnerabilitySeverity, int> counts = Enum.GetValues<VulnerabilitySeverity>()
            .ToDictionary(severity => severity, severity => newVulns.Count(v => v.Severity == severity));
        Dictionary<string, (string Subject, string Html)> contentByCulture = [];

        return recipients.Select(recipient =>
        {
            if (!contentByCulture.TryGetValue(recipient.Culture, out (string Subject, string Html) content))
            {
                content = RenderVulnerabilityAlert(recipient.Culture, projectName, organizationName, projectUrl,
                    isFirstScan, newVulns, counts);
                contentByCulture[recipient.Culture] = content;
            }

            return BuildMessage(recipient.Email, content.Subject, content.Html);
        }).ToList();
    }

    private (string Subject, string Html) RenderVulnerabilityAlert(string culture, string projectName,
        string organizationName, string projectUrl, bool isFirstScan, IReadOnlyList<VulnerabilityAlertEntry> newVulns,
        IReadOnlyDictionary<VulnerabilitySeverity, int> counts)
    {
        string scanLabel = isFirstScan
            ? Text(culture, "emails.vuln_alert.scan_first")
            : Text(culture, "emails.vuln_alert.scan_new");

        string html = RenderTemplate("vuln-alert.html", culture,
            new Dictionary<string, string>
            {
                ["{{PROJECT_NAME}}"]   = projectName,
                ["{{ORGANIZATION}}"]   = organizationName,
                ["{{SCAN_LABEL}}"]     = scanLabel,
                ["{{NEW_COUNT}}"]      = newVulns.Count.ToString(),
                ["{{COUNT_CRITICAL}}"] = counts[VulnerabilitySeverity.Critical].ToString(),
                ["{{COUNT_HIGH}}"]     = counts[VulnerabilitySeverity.High].ToString(),
                ["{{COUNT_MEDIUM}}"]   = counts[VulnerabilitySeverity.Medium].ToString(),
                ["{{COUNT_LOW}}"]      = counts[VulnerabilitySeverity.Low].ToString(),
                ["{{PROJECT_URL}}"]    = projectUrl
            },
            new Dictionary<string, string>
            {
                ["{{VULN_ROWS}}"] = BuildAlertRows(newVulns, culture)
            });

        string subject = Text(culture,
            isFirstScan ? "emails.vuln_alert.subject_first" : "emails.vuln_alert.subject_new",
            new Dictionary<string, string>
            {
                ["organization"] = organizationName,
                ["project"] = projectName,
                ["count"] = newVulns.Count.ToString()
            });

        return (subject, html);
    }

    private async Task SendAsync(MimeMessage message, string recipient, string logLabel,
        CancellationToken cancellationToken)
    {
        await DeliverAsync(message, cancellationToken);

        logger.LogInformation("{EmailKind:l} sent to {Email}", logLabel, MaskEmail(recipient));
    }

    private string Text(string culture, string key) => localizer.Get(culture, key);

    private string Text(string culture, string key, IReadOnlyDictionary<string, string> parameters) =>
        localizer.Get(culture, key, parameters);

    private static string MaskEmail(string email)
    {
        int at = email.IndexOf('@');

        return at <= 0 ? "***" : $"{email[0]}***{email[at..]}";
    }

    private string RenderTemplate(
        string fileName,
        string culture,
        IReadOnlyDictionary<string, string> values,
        IReadOnlyDictionary<string, string>? preRenderedHtml = null)
    {
        string template = LoadTemplate(fileName);

        template = TranslationToken().Replace(template, match => localizer.Get(culture, match.Groups[1].Value));

        foreach ((string placeholder, string value) in values)
            template = template.Replace(placeholder, WebUtility.HtmlEncode(value));

        if (preRenderedHtml is not null)
        {
            foreach ((string placeholder, string html) in preRenderedHtml)
                template = template.Replace(placeholder, html);
        }

        return template;
    }

    private static string LoadTemplate(string fileName) => Templates.GetOrAdd(fileName, ReadTemplate);

    private static string ReadTemplate(string fileName)
    {
        Assembly assembly = Assembly.GetExecutingAssembly();
        string resourceName = assembly.GetManifestResourceNames()
            .First(n => n.EndsWith(fileName, StringComparison.OrdinalIgnoreCase));

        using Stream stream = assembly.GetManifestResourceStream(resourceName)!;
        using StreamReader reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    private string BuildAlertRows(IReadOnlyList<VulnerabilityAlertEntry> newVulns, string culture)
    {
        string rows = string.Join("\n", newVulns.Take(MaxAlertRows).Select(v => BuildAlertRow(v, culture)));

        if (newVulns.Count > MaxAlertRows)
        {
            string more = localizer.Get(culture, "emails.vuln_alert.more",
                new Dictionary<string, string> { ["count"] = (newVulns.Count - MaxAlertRows).ToString() });
            rows += $"""<p style="margin:12px 0 0;font-size:12px;color:#8898bb;">{WebUtility.HtmlEncode(more)}</p>""";
        }

        return rows;
    }

    private string BuildAlertRow(VulnerabilityAlertEntry v, string culture)
    {
        (string color, string bg, string border) = SeverityPalette(v.Severity);
        string severityLabel = SeverityLabel(v.Severity, culture);
        string fixLabel = localizer.Get(culture, "emails.vuln_alert.fix");
        string threatBadges = BuildThreatBadges(v, culture);
        string fix = string.IsNullOrEmpty(v.FixedVersion) ? "" : $"""<tr><td style="padding-top:6px;font-size:12px;color:#5c6f90;">&rarr; {WebUtility.HtmlEncode(fixLabel)} : <span style="color:#16a34a;font-weight:700;font-family:'JetBrains Mono','SF Mono',Menlo,Consolas,monospace;">{WebUtility.HtmlEncode(v.FixedVersion)}</span></td></tr>""";
        return $"""
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;background-color:{bg};border:1px solid {border};border-radius:10px;">
              <tr>
                <td style="padding:12px 16px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td>
                        <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#ffffff;border:1px solid {border};color:{color};font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;font-family:'JetBrains Mono','SF Mono',Menlo,Consolas,monospace;margin-right:8px;">{WebUtility.HtmlEncode(severityLabel)}</span>
                        <span style="color:#0e1220;font-weight:700;font-size:13px;">{WebUtility.HtmlEncode(v.PackageName)}</span>{threatBadges}
                      </td>
                      <td align="right" style="font-family:'JetBrains Mono','SF Mono',Menlo,Consolas,monospace;font-size:11.5px;color:#5c6f90;white-space:nowrap;">{WebUtility.HtmlEncode(v.CveId)} &middot; CVSS {v.CvssScore.ToString("F1", CultureInfo.InvariantCulture)}</td>
                    </tr>
                    {fix}
                  </table>
                </td>
              </tr>
            </table>
            """;
    }

    private string BuildThreatBadges(VulnerabilityAlertEntry entry, string culture)
    {
        List<string> labels = [];

        if (entry.IsMaliciousPackage) labels.Add(localizer.Get(culture, "emails.vuln_alert.malicious"));
        if (entry.IsKnownExploited) labels.Add(localizer.Get(culture, "emails.vuln_alert.exploited"));

        return string.Concat(labels.Select(label =>
            $"""<span style="display:inline-block;margin-left:6px;padding:3px 8px;border-radius:6px;background-color:#b91c1c;color:#ffffff;font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;font-family:'JetBrains Mono','SF Mono',Menlo,Consolas,monospace;">{WebUtility.HtmlEncode(label)}</span>"""));
    }

    private static (string Color, string Background, string Border) SeverityPalette(VulnerabilitySeverity severity) =>
        severity switch
        {
            VulnerabilitySeverity.Critical => ("#b91c1c", "#fef2f2", "#f6c9c9"),
            VulnerabilitySeverity.High     => ("#c2410c", "#fff7ed", "#fcd7ae"),
            VulnerabilitySeverity.Medium   => ("#a16207", "#fefce8", "#f7e8a8"),
            _                              => ("#5c6f90", "#eef1f9", "#d8e0ee")
        };

    private string SeverityLabel(VulnerabilitySeverity severity, string culture) => severity switch
    {
        VulnerabilitySeverity.Critical => localizer.Get(culture, "emails.severity.critical"),
        VulnerabilitySeverity.High     => localizer.Get(culture, "emails.severity.high"),
        VulnerabilitySeverity.Medium   => localizer.Get(culture, "emails.severity.medium"),
        VulnerabilitySeverity.Low      => localizer.Get(culture, "emails.severity.low"),
        _                              => severity.ToString()
    };

    private MimeMessage BuildMessage(string recipient, string subject, string htmlBody, string? textBody = null)
    {
        MimeMessage message = new MimeMessage();
        message.From.Add(new MailboxAddress(_settings.FromName, _settings.FromAddress));
        message.To.Add(new MailboxAddress(recipient, recipient));
        message.Subject = subject;
        message.Body = new BodyBuilder { HtmlBody = htmlBody, TextBody = textBody }.ToMessageBody();

        return message;
    }

    private async Task DeliverAsync(MimeMessage message, CancellationToken cancellationToken)
    {
        using SmtpClient client = await ConnectAsync(cancellationToken);

        await client.SendAsync(new SmtpSendRequest(message), cancellationToken);
        await client.DisconnectAsync(true, cancellationToken);
    }

    private async Task<SmtpClient> ConnectAsync(CancellationToken cancellationToken)
    {
        if (string.IsNullOrEmpty(_settings.Host)) throw new InvalidOperationException("Email:Host is missing");

        SmtpClient client = new SmtpClient();

        try
        {
            await client.ConnectAsync(_settings.Host, _settings.Port, SocketOptionsFor(_settings.Port),
                cancellationToken);

            if (!string.IsNullOrEmpty(_settings.Username))
                await client.AuthenticateAsync(_settings.Username, _settings.Password, cancellationToken);

            return client;
        }
        catch
        {
            client.Dispose();
            throw;
        }
    }

    internal static SecureSocketOptions SocketOptionsFor(int port) =>
        port == ImplicitTlsPort ? SecureSocketOptions.SslOnConnect : SecureSocketOptions.StartTls;

    [GeneratedRegex(@"\{\{T:([A-Za-z0-9_.]+)\}\}")]
    private static partial Regex TranslationToken();
}
