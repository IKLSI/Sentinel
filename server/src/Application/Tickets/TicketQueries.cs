using Sentinel.Domain.Entities;

namespace Sentinel.Application.Tickets;

public static class TicketQueries
{
    public const string CreatedField = "Created";

    public static void RecordCreation(Ticket ticket) =>
        ticket.History.Add(new TicketHistory
        {
            TicketId = ticket.Id,
            UserId = ticket.CreatedById,
            Field = CreatedField,
            CreatedAt = ticket.CreatedAt
        });

    public static TicketHistory CreateHistory(Guid ticketId, Guid? userId, string field, string? oldValue, string? newValue) =>
        new()
        {
            TicketId = ticketId,
            UserId = userId,
            Field = field,
            OldValue = oldValue,
            NewValue = newValue,
            CreatedAt = DateTime.UtcNow
        };
}
