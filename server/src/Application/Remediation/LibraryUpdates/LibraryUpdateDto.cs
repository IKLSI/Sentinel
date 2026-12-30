namespace Sentinel.Application.Remediation.LibraryUpdates;

public class LibraryUpdateDto
{
    public string Key { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string CurrentVersion { get; set; } = string.Empty;
    public string TargetVersion { get; set; } = string.Empty;
}
