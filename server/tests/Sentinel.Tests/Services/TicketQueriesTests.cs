using FluentAssertions;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Entities;

namespace Sentinel.Tests.Services;

public class TicketQueriesTests
{
    [Fact]
    public void RecordCreation_TicketAutomatique_TraceLaCreationSansAuteur()
    {
        Ticket ticket = new() { CreatedAt = new DateTime(2026, 12, 1, 8, 0, 0, DateTimeKind.Utc) };

        TicketQueries.RecordCreation(ticket);

        ticket.History.Should().ContainSingle().Which.Should().BeEquivalentTo(new
        {
            TicketId = ticket.Id,
            UserId = (Guid?)null,
            Field = TicketHistoryFields.Created,
            CreatedAt = ticket.CreatedAt
        });
    }

    [Fact]
    public void RecordCreation_TicketManuel_TraceLAuteur()
    {
        Guid authorId = Guid.NewGuid();
        Ticket ticket = new() { CreatedById = authorId };

        TicketQueries.RecordCreation(ticket);

        ticket.History.Single().UserId.Should().Be(authorId);
    }
}
