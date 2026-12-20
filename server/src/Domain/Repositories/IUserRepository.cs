using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface IUserRepository : ICrudEntityWithIdRepository<User>
{
    Task<User?> GetOrDefaultByEmailAsync(string email, SingleEntityQueryOptions<User> options,
        CancellationToken cancellationToken);

    Task<User?> GetOrDefaultActiveByEmailAsync(string email, SingleEntityQueryOptions<User> options,
        CancellationToken cancellationToken);

    Task<User?> GetOrDefaultActiveAsync(Guid userId, SingleEntityQueryOptions<User> options,
        CancellationToken cancellationToken);

    Task<User?> GetOrDefaultActiveWithOrganizationAsync(Guid userId, CancellationToken cancellationToken);

    Task<User?> GetOrDefaultWithOrganizationAsync(Guid userId, CancellationToken cancellationToken);

    Task<User?> GetOrDefaultInOrganizationAsync(Guid userId, Guid organizationId,
        SingleEntityQueryOptions<User> options,
        CancellationToken cancellationToken);



    Task<IReadOnlyList<User>> ListActiveByEmailAsync(string email, QueryableQueryOptions options,
        CancellationToken cancellationToken);

    Task<PagedList<UserGridRow>> SearchInOrganizationAsync(Guid organizationId, UserFilter filter,
        UserSortField sortBy, SortDirection sortDirection, int page, int pageSize,
        CancellationToken cancellationToken);

    Task<string?> GetOrDefaultLanguageAsync(Guid userId, CancellationToken cancellationToken);

    Task<string?> GetOrDefaultFullNameAsync(Guid userId, CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<Guid, string>> ListFullNamesAsync(IReadOnlyCollection<Guid> userIds,
        CancellationToken cancellationToken);

    Task<string?> GetOrDefaultLanguageByEmailAsync(string email, CancellationToken cancellationToken);

    Task<IReadOnlyList<EmailRecipient>> ListAdminRecipientsAsync(Guid organizationId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<UserOptionRow>> ListOptionsByNameAsync(Guid organizationId,
        CancellationToken cancellationToken);

    Task<UserAccountStateRow?> GetOrDefaultAccountStateAsync(Guid userId, CancellationToken cancellationToken);

    Task<bool> ExistsInOrganizationAsync(Guid userId, Guid organizationId, CancellationToken cancellationToken);

    Task<bool> ExistsByEmailInOrganizationAsync(string email, Guid organizationId, CancellationToken cancellationToken);

    Task<bool> ExistsByEmailAcrossTenantsAsync(string email, CancellationToken cancellationToken);

    Task<int> CountActiveAdminsExcludingAsync(Guid organizationId, Guid excludedUserId,
        CancellationToken cancellationToken);
}
