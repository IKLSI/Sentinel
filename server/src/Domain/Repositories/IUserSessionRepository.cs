using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface IUserSessionRepository : ICrudEntityWithIdRepository<UserSession>
{
    Task<UserSession?> GetOrDefaultActiveByRefreshTokenHashAsync(string tokenHash, DateTime now,
        CancellationToken cancellationToken);

    Task<UserSession?> GetOrDefaultByPreviousRefreshTokenHashAsync(string tokenHash,
        CancellationToken cancellationToken);

    Task<bool> ExistsActiveAsync(Guid sessionId, Guid userId, DateTime now, CancellationToken cancellationToken);

    Task<IReadOnlyList<UserSessionRow>> ListActiveByUserAsync(Guid userId, DateTime now,
        CancellationToken cancellationToken);

    Task<int> DeleteForUserAsync(Guid userId, IReadOnlyCollection<Guid> sessionIds,
        CancellationToken cancellationToken);

    Task<int> DeleteAllForUserAsync(Guid userId, CancellationToken cancellationToken);
}
