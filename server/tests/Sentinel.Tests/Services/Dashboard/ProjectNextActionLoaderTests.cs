using FluentAssertions;
using Sentinel.Application.Dashboard.GetStats;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services.Dashboard;

public class ProjectNextActionLoaderTests
{
    private static readonly DateOnly Today = new(2026, 10, 19);

    [Fact]
    public void Resolve_TicketsDePlusieursProjets_ChaqueProjetNeVoitQueLesSiens()
    {
        Project withTicket = new ProjectGraphBuilder("A").Build();
        Project withoutTicket = new ProjectGraphBuilder("B").Build();
        OpenTicketRow ticket = new(Guid.NewGuid(), 7, withTicket.Id, TicketPriority.Critical, false, DateTime.UtcNow);

        IReadOnlyDictionary<Guid, NextActionDto?> actions =
            ProjectNextActionLoader.Resolve([withTicket, withoutTicket], [ticket], [], Today);

        actions[withTicket.Id]!.Kind.Should().Be(NextActionKind.AssignTicket);
        actions[withoutTicket.Id].Should().BeNull();
    }

    [Fact]
    public void Resolve_RuntimeBientotEnFinDeVie_ProposeLaMigrationAuSeulProjetConcerne()
    {
        Project concerned = new ProjectGraphBuilder("A").Build();
        Project other = new ProjectGraphBuilder("B").Build();
        DashboardRuntimeRow runtime = new(concerned.Id, ".NET", "8",
            Today.AddDays(10).ToDateTime(TimeOnly.MinValue), null, false);

        IReadOnlyDictionary<Guid, NextActionDto?> actions =
            ProjectNextActionLoader.Resolve([concerned, other], [], [runtime], Today);

        actions[concerned.Id]!.Kind.Should().Be(NextActionKind.PlanRuntimeMigration);
        actions[other.Id].Should().BeNull();
    }
}
