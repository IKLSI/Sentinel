using FluentAssertions;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Tests.Services;

public class TicketServiceMapToDtoTests
{
    private static readonly IReadOnlyDictionary<Guid, string> NoUserNames = new Dictionary<Guid, string>();

    [Fact]
    public void MapToDto_KeepsCommentOrderAndComposesNames()
    {
        Guid authorId = Guid.NewGuid();
        DateTime now = DateTime.UtcNow;

        TicketDto dto = TicketMapper.ToDto(NewDetail(Guid.NewGuid(), comments:
        [
            new TicketCommentRow(Guid.NewGuid(), authorId, "Ada", "Lovelace", "premier", now.AddMinutes(1)),
            new TicketCommentRow(Guid.NewGuid(), authorId, "Ada", "", "deuxième", now.AddMinutes(2)),
        ]), NoUserNames);

        dto.CommentCount.Should().Be(2);
        dto.Comments.Select(comment => comment.Content).Should().Equal("premier", "deuxième");
        dto.Comments.Select(comment => comment.AuthorName).Should().Equal("Ada Lovelace", "Ada");
        dto.CreatedByName.Should().Be(string.Empty);
    }

    private static TicketDetailRow NewDetail(Guid id, IReadOnlyList<TicketCommentRow> comments) => new(
        id, 1, null, null, "T", string.Empty, TicketPriority.Medium, TicketType.Bug, TicketStatus.New,
        null, null, null, null, null, DateTime.UtcNow, null, null, comments, []);
}
