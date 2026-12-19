using FluentAssertions;
using Sentinel.Application.Common;
using Sentinel.Application.Tickets.CountUnassignedCritical;
using Sentinel.Domain.Entities;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class UnassignedCriticalTicketCountServiceTests
{
    [Fact]
    public async Task ExecuteAsync_CompteLesTicketsCritiquesOuvertsSansResponsableDeLOrganisation()
    {
        using TestScope scope = new TestScope();
        Guid foreignOrganizationId = Guid.NewGuid();
        Guid foreignUserId = Guid.NewGuid();
        await scope.SeedAsync(
            NewUser(scope.OrganizationId, scope.UserId),
            NewUser(foreignOrganizationId, foreignUserId),
            NewTicket(scope.OrganizationId, scope.UserId, TicketPriority.Critical, TicketStatus.New),
            NewTicket(scope.OrganizationId, scope.UserId, TicketPriority.Critical, TicketStatus.Testing),
            NewTicket(scope.OrganizationId, scope.UserId, TicketPriority.Critical, TicketStatus.New,
                assignedToId: scope.UserId),
            NewTicket(scope.OrganizationId, scope.UserId, TicketPriority.Critical, TicketStatus.Resolved),
            NewTicket(scope.OrganizationId, scope.UserId, TicketPriority.High, TicketStatus.New),
            NewTicket(foreignOrganizationId, foreignUserId, TicketPriority.Critical, TicketStatus.New));

        Result<UnassignedCriticalTicketCountDto> result = await Sut(scope)
            .ExecuteAsync(TestContext.Current.CancellationToken);

        result.Value!.Count.Should().Be(2);
    }

    [Fact]
    public async Task ExecuteAsync_WhenTenantIsNotResolved_ReturnsUnauthorized()
    {
        using TestScope scope = new TestScope();
        scope.Tenant.OrganizationId = null;

        Result<UnassignedCriticalTicketCountDto> result = await Sut(scope)
            .ExecuteAsync(TestContext.Current.CancellationToken);

        result.Status.Should().Be(ResultStatus.Unauthorized);
    }

    private static UnassignedCriticalTicketCountService Sut(TestScope scope) => new(scope.Tickets, scope.Tenant);

    private static User NewUser(Guid organizationId, Guid userId) => new()
    {
        Id = userId,
        OrganizationId = organizationId,
        Email = $"auteur-{userId:N}@test.fr",
        FirstName = "Auteur",
        LastName = "Test",
        PasswordHash = "hash",
        Role = UserRole.Developer,
        AccessStatus = UserAccessStatus.Active
    };

    private static Ticket NewTicket(Guid organizationId, Guid createdById, TicketPriority priority,
        TicketStatus status, Guid? assignedToId = null) => new()
    {
        Id = Guid.NewGuid(),
        OrganizationId = organizationId,
        Title = "Ticket de test",
        Description = "Description",
        Priority = priority,
        Status = status,
        Type = TicketType.Bug,
        CreatedById = createdById,
        AssignedToId = assignedToId,
        CreatedAt = DateTime.UtcNow,
        UpdatedAt = DateTime.UtcNow
    };
}
