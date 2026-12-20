using System.Linq.Expressions;
using Sentinel.Domain.Entities;
namespace Sentinel.Application.Tickets;

public class TicketDto
{
    public static readonly Expression<Func<Ticket, TicketDto>> FromTicket = ticket => new TicketDto
    {
        Id = ticket.Id,
        Reference = TicketReference.For(ticket.Number),
        ProjectId = ticket.ProjectId,
        ProjectName = ticket.Project != null ? ticket.Project.Name : null,
        Title = ticket.Title,
        Description = ticket.Description,
        Priority = ticket.Priority,
        Type = ticket.Type,
        Status = ticket.Status,
        AssignedToId = ticket.AssignedToId,
        AssignedToName = PersonName.Format(
            ticket.AssignedTo != null ? ticket.AssignedTo.FirstName : null,
            ticket.AssignedTo != null ? ticket.AssignedTo.LastName : null),
        CreatedByName = PersonName.Format(
            ticket.CreatedBy != null ? ticket.CreatedBy.FirstName : null,
            ticket.CreatedBy != null ? ticket.CreatedBy.LastName : null) ?? string.Empty,
        CreatedAt = ticket.CreatedAt,
        CommentCount = ticket.Comments.Count
    };

    public Guid Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public Guid? ProjectId { get; set; }
    public string? ProjectName { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketPriority Priority { get; set; }
    public TicketType Type { get; set; }
    public TicketStatus Status { get; set; }
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public int CommentCount { get; set; }
    public string? FindingKind { get; set; }
    public string? FindingKey { get; set; }
    public TicketFindingDto? Finding { get; set; }
    public List<TicketCommentDto> Comments { get; set; } = new();
    public List<TicketHistoryDto> History { get; set; } = new();
}

public class TicketCommentDto
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class TicketHistoryDto
{
    public Guid Id { get; set; }
    public string UserName { get; set; } = string.Empty;
    public TicketHistoryKind Kind { get; set; }
    public TicketStatus? FromStatus { get; set; }
    public TicketStatus? ToStatus { get; set; }
    public TicketPriority? FromPriority { get; set; }
    public TicketPriority? ToPriority { get; set; }
    public TicketType? FromType { get; set; }
    public TicketType? ToType { get; set; }
    public string? AssigneeName { get; set; }
    public string Field { get; set; } = string.Empty;
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateCommentDto
{
    public string Content { get; set; } = string.Empty;
}
