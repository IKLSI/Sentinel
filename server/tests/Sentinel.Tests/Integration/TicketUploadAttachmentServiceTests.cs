using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Common;
using Sentinel.Application.Tickets;
using Sentinel.Application.Tickets.UploadAttachment;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Infrastructure.Storage;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Integration;

[Collection(PostgresCollection.Name)]
public class TicketUploadAttachmentServiceTests
{
    private static readonly byte[] Content = [1, 2, 3];

    private readonly PostgresFixture _fixture;

    public TicketUploadAttachmentServiceTests(PostgresFixture fixture)
    {
        _fixture = fixture;
    }

    [Theory]
    [InlineData(3, true)]
    [InlineData(2, false)]
    public async Task ExecuteAsync_RefuseLeFichierQuiDepasseLeQuotaDeLOrganisation(int remainingBytes, bool accepted)
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        Ticket ticket = scope.NewTicket("Ticket avec pièces jointes");
        TicketAttachment existing = new()
        {
            TicketId = ticket.Id,
            UploadedById = scope.UserId,
            FileName = "existant.txt",
            ContentType = "text/plain",
            ContentLength = OrganizationLimits.MaxAttachmentBytes - remainingBytes
        };
        await scope.SeedAsync(scope.NewOrganization(), scope.NewUser(), ticket, existing);

        TicketUploadAttachmentService sut = new(scope.Tickets, new TicketAttachmentRepository(scope.Context),
            scope.Organizations, scope.UnitOfWorkManager, new FakeAuditLogService(), new NoopRealtimeNotifier(),
            scope.Tenant, new InlineAttachmentStorage(), new TicketUploadAttachmentValidator());

        Result<TicketAttachmentDto> result = await sut.ExecuteAsync(ticket.Id, new TicketAttachmentUploadModel
        {
            FileName = "nouveau.txt",
            ContentType = "text/plain",
            Size = Content.Length,
            Content = new MemoryStream(Content)
        }, TestContext.Current.CancellationToken);

        result.IsSuccess.Should().Be(accepted);
        result.Code.Should().Be(accepted ? null : ErrorCodes.TicketAttachmentQuotaReached);
        (await scope.Context.Set<TicketAttachment>().CountAsync(TestContext.Current.CancellationToken))
            .Should().Be(accepted ? 2 : 1);
    }
}
