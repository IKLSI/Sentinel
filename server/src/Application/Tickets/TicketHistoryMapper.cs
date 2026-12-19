using Sentinel.Application.Common;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Tickets;

public static class TicketHistoryMapper
{
    public static IReadOnlyList<Guid> ReferencedUserIds(IEnumerable<TicketHistoryRow> history) =>
        history
            .Where(entry => KindOfField(entry.Field) == TicketHistoryKind.Assigned)
            .Select(entry => Guid.TryParse(entry.NewValue, out Guid userId) ? userId : (Guid?)null)
            .OfType<Guid>()
            .Distinct()
            .ToList();

    public static TicketHistoryDto ToDto(TicketHistoryRow entry, IReadOnlyDictionary<Guid, string> userNames)
    {
        TicketHistoryDto dto = new()
        {
            Id = entry.Id,
            UserName = PersonName.Format(entry.UserFirstName, entry.UserLastName) ?? string.Empty,
            Kind = TicketHistoryKind.FieldChanged,
            Field = entry.Field,
            OldValue = entry.OldValue,
            NewValue = entry.NewValue,
            CreatedAt = entry.CreatedAt
        };

        switch (KindOfField(entry.Field))
        {
            case TicketHistoryKind.Created:
                dto.Kind = TicketHistoryKind.Created;
                break;
            case TicketHistoryKind.StatusChanged
                when EnumValue.TryParse(entry.OldValue, out TicketStatus fromStatus)
                     && EnumValue.TryParse(entry.NewValue, out TicketStatus toStatus):
                dto.Kind = TicketHistoryKind.StatusChanged;
                dto.FromStatus = fromStatus;
                dto.ToStatus = toStatus;
                break;
            case TicketHistoryKind.PriorityChanged
                when EnumValue.TryParse(entry.OldValue, out TicketPriority fromPriority)
                     && EnumValue.TryParse(entry.NewValue, out TicketPriority toPriority):
                dto.Kind = TicketHistoryKind.PriorityChanged;
                dto.FromPriority = fromPriority;
                dto.ToPriority = toPriority;
                break;
            case TicketHistoryKind.TypeChanged
                when EnumValue.TryParse(entry.OldValue, out TicketType fromType)
                     && EnumValue.TryParse(entry.NewValue, out TicketType toType):
                dto.Kind = TicketHistoryKind.TypeChanged;
                dto.FromType = fromType;
                dto.ToType = toType;
                break;
            case TicketHistoryKind.Assigned when string.IsNullOrWhiteSpace(entry.NewValue):
                dto.Kind = TicketHistoryKind.Unassigned;
                break;
            case TicketHistoryKind.Assigned:
                dto.Kind = TicketHistoryKind.Assigned;
                dto.AssigneeName = AssigneeName(entry.NewValue!, userNames);
                break;
        }

        return dto;
    }

    private static string? AssigneeName(string value, IReadOnlyDictionary<Guid, string> userNames) =>
        Guid.TryParse(value, out Guid userId) ? userNames.GetValueOrDefault(userId) : value;

    private static TicketHistoryKind KindOfField(string field)
    {
        string normalized = field.ToLowerInvariant();

        if (normalized.Contains("create") || normalized == "creation")
            return TicketHistoryKind.Created;

        if (normalized.Contains("status"))
            return TicketHistoryKind.StatusChanged;

        if (normalized.Contains("assign"))
            return TicketHistoryKind.Assigned;

        if (normalized.Contains("priority"))
            return TicketHistoryKind.PriorityChanged;

        if (string.Equals(field, TicketHistoryFields.Type, StringComparison.OrdinalIgnoreCase))
            return TicketHistoryKind.TypeChanged;

        return TicketHistoryKind.FieldChanged;
    }
}
