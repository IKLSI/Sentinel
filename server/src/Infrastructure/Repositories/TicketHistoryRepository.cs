using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class TicketHistoryRepository(SentinelContext context)
    : CrudEntityWithIdRepository<TicketHistory>(context), ITicketHistoryRepository
{
}
