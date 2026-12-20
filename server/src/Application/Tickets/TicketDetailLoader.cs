using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Tickets;

public class TicketDetailLoader(ITicketRepository ticketRepository, IUserRepository userRepository)
{
    public async Task<TicketDto?> LoadOrDefaultAsync(Guid ticketId, CancellationToken cancellationToken)
    {
        TicketDetailRow? ticket = await ticketRepository.GetOrDefaultDetailAsync(ticketId, cancellationToken);

        return ticket == null ? null : await ToDtoAsync(ticket, cancellationToken);
    }

    public async Task<TicketDto> ToDtoAsync(TicketDetailRow ticket, CancellationToken cancellationToken)
    {
        IReadOnlyList<Guid> userIds = TicketHistoryMapper.ReferencedUserIds(ticket.History);

        IReadOnlyDictionary<Guid, string> userNames = userIds.Count == 0
            ? new Dictionary<Guid, string>()
            : await userRepository.ListFullNamesAsync(userIds, cancellationToken);

        return TicketMapper.ToDto(ticket, userNames);
    }
}
