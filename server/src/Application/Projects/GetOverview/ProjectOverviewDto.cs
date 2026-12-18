using Sentinel.Application.Dashboard.GetStats;

namespace Sentinel.Application.Projects.GetOverview;

public class ProjectOverviewDto : ProjectHeaderDto
{
    public List<DependencyDto> VulnerableDependencies { get; set; } = new();
    public NextActionDto? NextAction { get; set; }
}
