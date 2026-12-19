using System.Globalization;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Scanning;

public class TeamsAlertMessageBuilder(ILocalizer localizer)
{
    private const int MaxLines = 8;

    public TeamsMessage BuildAlert(string organizationName, string projectName, string projectUrl, string culture,
        bool isFirstScan, IReadOnlyList<VulnerabilityAlertEntry> entries)
    {
        Dictionary<string, string> parameters = new()
        {
            ["organization"] = organizationName,
            ["project"] = projectName,
            ["count"] = entries.Count.ToString(CultureInfo.InvariantCulture)
        };

        List<TeamsFact> facts = Enum.GetValues<VulnerabilitySeverity>()
            .Select(severity => (Severity: severity, Count: entries.Count(entry => entry.Severity == severity)))
            .Where(item => item.Count > 0)
            .Select(item => new TeamsFact(
                localizer.Get(culture, $"emails.severity.{item.Severity.ToString().ToLowerInvariant()}"),
                item.Count.ToString(CultureInfo.InvariantCulture)))
            .ToList();

        List<string> lines = entries.Take(MaxLines).Select(entry => Line(entry, culture)).ToList();

        if (entries.Count > MaxLines)
        {
            lines.Add(localizer.Get(culture, "emails.vuln_alert.more", new Dictionary<string, string>
            {
                ["count"] = (entries.Count - MaxLines).ToString(CultureInfo.InvariantCulture)
            }));
        }

        return new TeamsMessage(
            localizer.Get(culture, "teams.vuln_alert.title", parameters),
            localizer.Get(culture, isFirstScan ? "teams.vuln_alert.summary_first" : "teams.vuln_alert.summary_new",
                parameters),
            facts,
            lines,
            localizer.Get(culture, "emails.vuln_alert.cta"),
            projectUrl);
    }

    public TeamsMessage BuildTest(string projectName, string projectUrl, string culture)
    {
        Dictionary<string, string> parameters = new() { ["project"] = projectName };

        return new TeamsMessage(
            localizer.Get(culture, "teams.test.title", parameters),
            localizer.Get(culture, "teams.test.summary", parameters),
            [],
            [],
            localizer.Get(culture, "emails.vuln_alert.cta"),
            projectUrl);
    }

    private string Line(VulnerabilityAlertEntry entry, string culture)
    {
        List<string> flags = [];

        if (entry.IsMaliciousPackage) flags.Add(localizer.Get(culture, "emails.vuln_alert.malicious"));
        if (entry.IsKnownExploited) flags.Add(localizer.Get(culture, "emails.vuln_alert.exploited"));

        string flagSuffix = flags.Count == 0 ? string.Empty : $" [{string.Join(", ", flags)}]";
        string fix = string.IsNullOrEmpty(entry.FixedVersion)
            ? string.Empty
            : $" → {localizer.Get(culture, "emails.vuln_alert.fix")} {entry.FixedVersion}";

        return $"**{entry.Severity}** {entry.PackageName} — {entry.CveId}{flagSuffix}{fix}";
    }
}
