using Sentinel.Domain.Entities;
namespace Sentinel.Application.Dashboard.GetStats;

public class UrgentTicketDto
{
    public string Id { get; set; } = string.Empty;
    public string Reference { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public TicketPriority Priority { get; set; }
    public TicketType Type { get; set; }
    public string? ProjectName { get; set; }
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public int CommentCount { get; set; }
}
