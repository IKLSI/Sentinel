namespace Sentinel.Application.Projects.Import;

public class CreateProjectDto
{
    public string Name { get; set; } = string.Empty;
    public string? RepositoryUrl { get; set; }
    public string ScanFrequency { get; set; } = "Weekly";
}
