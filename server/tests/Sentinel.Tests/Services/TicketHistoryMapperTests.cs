using FluentAssertions;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Tests.Services;

public class TicketHistoryMapperTests
{
    private static readonly Guid AssigneeId = Guid.NewGuid();

    private static readonly IReadOnlyDictionary<Guid, string> UserNames =
        new Dictionary<Guid, string> { [AssigneeId] = "Ada Lovelace" };

    [Theory]
    [InlineData("Created")]
    [InlineData("creation")]
    [InlineData("TicketCreated")]
    public void ToDto_CreationField_ReturnsCreated(string field)
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(Entry(field, null, null), UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.Created);
    }

    [Theory]
    [InlineData("inprogress", "resolved")]
    [InlineData("InProgress", "Resolved")]
    public void ToDto_StatusChange_ParsesLegacyLowercaseAndCurrentValues(string from, string to)
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(Entry(TicketHistoryFields.Status, from, to), UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.StatusChanged);
        dto.FromStatus.Should().Be(TicketStatus.InProgress);
        dto.ToStatus.Should().Be(TicketStatus.Resolved);
    }

    [Fact]
    public void ToDto_PriorityChange_ReturnsTypedPriorities()
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(Entry(TicketHistoryFields.Priority, "Low", "Critical"),
            UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.PriorityChanged);
        dto.FromPriority.Should().Be(TicketPriority.Low);
        dto.ToPriority.Should().Be(TicketPriority.Critical);
    }

    [Fact]
    public void ToDto_TypeChange_ReturnsTypedTypes()
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(Entry(TicketHistoryFields.Type, "Bug", "Security"),
            UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.TypeChanged);
        dto.FromType.Should().Be(TicketType.Bug);
        dto.ToType.Should().Be(TicketType.Security);
    }

    [Fact]
    public void ToDto_AssignmentToKnownUser_ResolvesTheName()
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(
            Entry(TicketHistoryFields.AssignedTo, null, AssigneeId.ToString()), UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.Assigned);
        dto.AssigneeName.Should().Be("Ada Lovelace");
    }

    [Fact]
    public void ToDto_AssignmentToUnknownUser_LeavesTheNameEmpty()
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(
            Entry(TicketHistoryFields.AssignedTo, null, Guid.NewGuid().ToString()), UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.Assigned);
        dto.AssigneeName.Should().BeNull();
    }

    [Fact]
    public void ToDto_AssignmentCleared_ReturnsUnassigned()
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(
            Entry(TicketHistoryFields.AssignedTo, AssigneeId.ToString(), null), UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.Unassigned);
    }

    [Theory]
    [InlineData("Status", "archived", "resolved")]
    [InlineData("Title", "Avant", "Après")]
    public void ToDto_UnknownFieldOrValue_FallsBackToFieldChangedWithRawValues(string field, string from, string to)
    {
        TicketHistoryDto dto = TicketHistoryMapper.ToDto(Entry(field, from, to), UserNames);

        dto.Kind.Should().Be(TicketHistoryKind.FieldChanged);
        dto.Field.Should().Be(field);
        dto.OldValue.Should().Be(from);
        dto.NewValue.Should().Be(to);
    }

    [Fact]
    public void ReferencedUserIds_ReturnsDistinctAssigneeIdsOnly()
    {
        IReadOnlyList<Guid> ids = TicketHistoryMapper.ReferencedUserIds(
        [
            Entry(TicketHistoryFields.AssignedTo, null, AssigneeId.ToString()),
            Entry(TicketHistoryFields.AssignedTo, AssigneeId.ToString(), AssigneeId.ToString()),
            Entry(TicketHistoryFields.Status, Guid.NewGuid().ToString(), Guid.NewGuid().ToString()),
            Entry(TicketHistoryFields.AssignedTo, AssigneeId.ToString(), null)
        ]);

        ids.Should().Equal(AssigneeId);
    }

    private static TicketHistoryRow Entry(string field, string? oldValue, string? newValue) =>
        new(Guid.NewGuid(), "Grace", "Hopper", field, oldValue, newValue, DateTime.UtcNow);
}
