namespace Sentinel.Application.Remediation.LibraryUpdates;

public class LibraryUpdatesDto
{
    public List<LibraryUpdateDto> Minor { get; set; } = [];
    public List<LibraryUpdateDto> Major { get; set; } = [];
    public bool Available { get; set; }
    public RemediationDto? Remediation { get; set; }
}
