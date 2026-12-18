using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Tickets;

public static class TicketFindingMapper
{
    private const string NvdVulnerabilityUrl = "https://nvd.nist.gov/vuln/detail/";
    private const string OsvVulnerabilityUrl = "https://osv.dev/vulnerability/";
    private const string CvePrefix = "CVE-";

    public static TicketFindingDto? Resolve(Project project, FindingKind kind, string findingKey) => kind switch
    {
        FindingKind.Vulnerability => FindingLocator.FindVulnerability(project, findingKey) is { } finding
            ? ToDto(finding.Dependency, finding.Vulnerability)
            : null,
        FindingKind.OutdatedDependency => FindingLocator.FindOutdatedDependency(project, findingKey) is { } dependency
            ? ToDto(dependency)
            : null,
        _ => null
    };

    public static string ReferenceUrlOf(Vulnerability vulnerability) =>
        vulnerability.CveAlias?.StartsWith(CvePrefix, StringComparison.OrdinalIgnoreCase) == true
            ? NvdVulnerabilityUrl + Uri.EscapeDataString(vulnerability.CveAlias)
            : OsvVulnerabilityUrl + Uri.EscapeDataString(vulnerability.CveId);

    private static TicketFindingDto ToDto(Dependency dependency, Vulnerability vulnerability)
    {
        TicketFindingDto dto = ToDto(dependency);

        dto.FixedVersion = vulnerability.FixedVersion;
        dto.Severity = vulnerability.Severity.ToString();
        dto.CvssScore = vulnerability.CvssScore;
        dto.EpssScore = vulnerability.EpssScore;
        dto.IsKnownExploited = vulnerability.IsKnownExploited;
        dto.Reference = VulnerabilityIdentity.Of(vulnerability);
        dto.ReferenceUrl = ReferenceUrlOf(vulnerability);
        dto.Summary = string.IsNullOrWhiteSpace(vulnerability.Description) ? null : vulnerability.Description.Trim();

        return dto;
    }

    private static TicketFindingDto ToDto(Dependency dependency) => new()
    {
        DependencyName = dependency.Name,
        Ecosystem = dependency.Ecosystem.ToString(),
        InstalledVersion = dependency.CurrentVersion,
        LatestVersion = dependency.LatestVersion,
        DependencyType = dependency.Type.ToString(),
        IsDirect = dependency.IsDirect
    };
}
