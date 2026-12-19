namespace Sentinel.Application.Tickets;

public enum TicketHistoryKind
{
    Created,
    StatusChanged,
    PriorityChanged,
    TypeChanged,
    Assigned,
    Unassigned,
    FieldChanged
}
