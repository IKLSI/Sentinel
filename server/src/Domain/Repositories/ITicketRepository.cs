using System.Linq.Expressions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface ITicketRepository : ICrudEntityWithIdRepository<Ticket>
{
    Task<TicketDetailRow?> GetOrDefaultDetailAsync(Guid ticketId, CancellationToken cancellationToken);

    Task<PagedList<TModel>> SearchAsync<TModel>(Guid organizationId, TicketFilter filter, TicketSortField sortBy,
        SortDirection sortDirection, int page, int pageSize, Expression<Func<Ticket, TModel>> projection,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<TicketExportRow>> ListForExportAsync(Guid organizationId, TicketFilter filter, int maxRows,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<UserExportTicketRow>> ListForUserDataExportAsync(Guid userId, int take,
        CancellationToken cancellationToken);

    Task<int> CountOpenUnassignedCriticalAsync(Guid organizationId, CancellationToken cancellationToken);

    Task<bool> ExistsInOrganizationAsync(Guid ticketId, Guid organizationId, CancellationToken cancellationToken);

    Task<int> DeleteInOrganizationAsync(Guid ticketId, Guid organizationId, CancellationToken cancellationToken);

    Task<Ticket?> GetOrDefaultOpenForFindingAsync(Guid projectId, FindingKind kind, string findingKey,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<FindingTicketRow>> ListFindingLinksByProjectAsync(Guid projectId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<Ticket>> ListFindingLinkedByProjectAsync(Guid projectId, QueryableQueryOptions options,
        CancellationToken cancellationToken);
}
