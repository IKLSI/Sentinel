using Sentinel.Application.Common.Contracts;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Tickets;

public class TicketFindingDto
{
    public string DependencyName { get; set; } = string.Empty;
    [EnumValues(typeof(DependencyEcosystem))]
    public string Ecosystem { get; set; } = string.Empty;
    public string InstalledVersion { get; set; } = string.Empty;
    public string? FixedVersion { get; set; }
    public string? LatestVersion { get; set; }
    [EnumValues(typeof(DependencyType))]
    public string DependencyType { get; set; } = string.Empty;
    public bool IsDirect { get; set; }
    [EnumValues(typeof(VulnerabilitySeverity))]
    public string? Severity { get; set; }
    public decimal? CvssScore { get; set; }
    public decimal? EpssScore { get; set; }
    public bool IsKnownExploited { get; set; }
    public string? Reference { get; set; }
    public string? ReferenceUrl { get; set; }
    public string? Summary { get; set; }
}
