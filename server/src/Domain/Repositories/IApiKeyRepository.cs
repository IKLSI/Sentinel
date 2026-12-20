using System.Linq.Expressions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface IApiKeyRepository : ICrudEntityWithIdRepository<ApiKey>
{
    Task<IReadOnlyList<TModel>> ListForOrganizationAsync<TModel>(Guid organizationId, ApiKeySortField sortBy,
        SortDirection sortDirection, Expression<Func<ApiKey, TModel>> projection,
        CancellationToken cancellationToken);

    Task<ApiKey?> GetOrDefaultActiveInOrganizationAsync(Guid apiKeyId, Guid organizationId,
        CancellationToken cancellationToken);

    Task<ApiKey?> GetOrDefaultInOrganizationAsync(Guid apiKeyId, Guid organizationId,
        SingleEntityQueryOptions<ApiKey> options,
        CancellationToken cancellationToken);

    Task<ApiKeyAuthenticationRow?> GetOrDefaultActiveAuthenticationByHashAcrossTenantsAsync(string keyHash,
        CancellationToken cancellationToken);

    Task<int> UpdateLastUsedAtAcrossTenantsAsync(Guid apiKeyId, DateTime usedAt, DateTime staleBefore,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<string>> ListKeyHashesForUserAsync(Guid userId, CancellationToken cancellationToken);

    Task<int> RevokeAllForUserAsync(Guid userId, CancellationToken cancellationToken);
}
