using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public sealed record TicketExportRow(
    int Number,
    string? ProjectName,
    string Title,
    TicketPriority Priority,
    TicketType Type,
    TicketStatus Status,
    string? AssignedToFirstName,
    string? AssignedToLastName,
    string? CreatedByFirstName,
    string? CreatedByLastName,
    DateTime CreatedAt,
    DateTime UpdatedAt);

public sealed record UserGridRow(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    UserRole Role,
    UserAccessStatus AccessStatus,
    DateTime CreatedAt,
    DateTime? LastLoginAt,
    ThemeType Theme,
    string Language);
