using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Integration;

[Collection(PostgresCollection.Name)]
public class TicketRepositoryTests
{
    private readonly PostgresFixture _fixture;

    public TicketRepositoryTests(PostgresFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task SearchAsync_QuandLaRechercheDiffereParLaCasse_RemonteLeTicket()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        await scope.SeedAsync(scope.NewOrganization(), scope.NewUser());
        await scope.SeedAsync(scope.NewTicket("Fuite mémoire sur le Scanner"));

        PagedList<TicketDto> page = await scope.Tickets.SearchAsync(
            scope.OrganizationId, new TicketFilter { Search = "SCANNER" }, TicketSortField.Priority,
            SortDirection.Desc, 1, 20, TicketDto.FromTicket, CancellationToken.None);

        page.TotalCount.Should().Be(1);
    }

    [Fact]
    public async Task SearchAsync_QuandLeTermeEstDansUnCommentaire_RemonteLeTicket()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        await scope.SeedAsync(scope.NewOrganization(), scope.NewUser());

        Ticket ticket = scope.NewTicket("Titre sans rapport");
        await scope.SeedAsync(ticket);
        await scope.SeedAsync(new TicketComment
        {
            TicketId = ticket.Id,
            AuthorId = scope.UserId,
            Content = "La régression vient du parseur de manifeste"
        });

        PagedList<TicketDto> page = await scope.Tickets.SearchAsync(
            scope.OrganizationId, new TicketFilter { Search = "parseur" }, TicketSortField.Priority,
            SortDirection.Desc, 1, 20, TicketDto.FromTicket, CancellationToken.None);

        page.TotalCount.Should().Be(1);
        page.Items.Single().Id.Should().Be(ticket.Id);
    }

    [Fact]
    public async Task SearchAsync_QuandLeTermeContientUnCaractereJoker_NeLeTraitePasCommeUnMotif()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        await scope.SeedAsync(scope.NewOrganization(), scope.NewUser());
        await scope.SeedAsync(scope.NewTicket("Un titre quelconque"));

        PagedList<TicketDto> page = await scope.Tickets.SearchAsync(
            scope.OrganizationId, new TicketFilter { Search = "%" }, TicketSortField.Priority,
            SortDirection.Desc, 1, 20, TicketDto.FromTicket, CancellationToken.None);

        page.TotalCount.Should().Be(0);
    }

    [Fact]
    public async Task DeleteInOrganizationAsync_SupprimeLeTicketEtSesCommentairesEnCascade()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        await scope.SeedAsync(scope.NewOrganization(), scope.NewUser());

        Ticket ticket = scope.NewTicket("Ticket à supprimer");
        await scope.SeedAsync(ticket);
        await scope.SeedAsync(new TicketComment
        {
            TicketId = ticket.Id,
            AuthorId = scope.UserId,
            Content = "Commentaire lié"
        });

        int deleted = await scope.Tickets.DeleteInOrganizationAsync(
            ticket.Id, scope.OrganizationId, CancellationToken.None);

        deleted.Should().Be(1);

        scope.Context.ChangeTracker.Clear();

        (await scope.Context.Tickets.AnyAsync(t => t.Id == ticket.Id, TestContext.Current.CancellationToken)).Should().BeFalse();
        (await scope.Context.TicketComments.AnyAsync(c => c.TicketId == ticket.Id, TestContext.Current.CancellationToken)).Should().BeFalse();
    }

    [Fact]
    public async Task DeleteInOrganizationAsync_QuandLeTicketAppartientAUneAutreOrganisation_NeSupprimeRien()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);

        Guid foreignOrganizationId = Guid.NewGuid();
        Guid foreignUserId = Guid.NewGuid();

        await scope.SeedAsSystemAsync(
            scope.NewOrganization(foreignOrganizationId),
            scope.NewUser(foreignUserId, foreignOrganizationId));

        Ticket foreignTicket = scope.NewTicket("Ticket d'une autre organisation", foreignOrganizationId, foreignUserId);
        await scope.SeedAsSystemAsync(foreignTicket);

        int deleted = await scope.Tickets.DeleteInOrganizationAsync(
            foreignTicket.Id, scope.OrganizationId, CancellationToken.None);

        deleted.Should().Be(0);
    }

    [Fact]
    public async Task GetOrDefaultDetailAsync_ProjetteAuteurEtCommentaires()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        await scope.SeedAsync(scope.NewOrganization(), scope.NewUser());

        Ticket ticket = scope.NewTicket("Ticket détaillé");
        await scope.SeedAsync(ticket);
        await scope.SeedAsync(new TicketComment
        {
            TicketId = ticket.Id,
            AuthorId = scope.UserId,
            Content = "Premier commentaire"
        });

        TicketDetailRow? loaded = await scope.Tickets.GetOrDefaultDetailAsync(ticket.Id, CancellationToken.None);

        loaded.Should().NotBeNull();
        loaded!.CreatedByFirstName.Should().Be("Auteur");
        loaded.Comments.Should().ContainSingle()
            .Which.Should().Match<TicketCommentRow>(comment => comment.AuthorLastName == "Test");
    }

    [Fact]
    public async Task LesPolitiquesRls_MasquentLesTicketsDesAutresOrganisations()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);

        Guid foreignOrganizationId = Guid.NewGuid();
        Guid foreignUserId = Guid.NewGuid();

        await scope.SeedAsSystemAsync(
            scope.NewOrganization(foreignOrganizationId),
            scope.NewUser(foreignUserId, foreignOrganizationId));

        Ticket foreignTicket = scope.NewTicket("Ticket confidentiel", foreignOrganizationId, foreignUserId);
        await scope.SeedAsSystemAsync(foreignTicket);

        int visible = await scope.Context.Tickets
            .IgnoreQueryFilters()
            .CountAsync(t => t.Id == foreignTicket.Id, TestContext.Current.CancellationToken);

        visible.Should().Be(0, "row level security must filter even without the EF Core filter");
    }
}
