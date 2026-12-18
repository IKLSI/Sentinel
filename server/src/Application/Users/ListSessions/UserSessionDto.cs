namespace Sentinel.Application.Users.ListSessions;

public class UserSessionDto
{
    public Guid Id { get; set; }
    public string? DeviceLabel { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime LastUsedAt { get; set; }
    public bool IsCurrent { get; set; }
}
