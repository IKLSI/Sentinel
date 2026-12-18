using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class UserSessionRepository : CrudEntityWithIdRepository<UserSession>, IUserSessionRepository
{
    public UserSessionRepository(SentinelContext context) : base(context) { }

    public Task<UserSession?> GetOrDefaultActiveByRefreshTokenHashAsync(string tokenHash, DateTime now,
        CancellationToken cancellationToken) =>
        Query(QueryTracking.Tracked)
            .Include(s => s.User)
            .FirstOrDefaultAsync(s =>
                s.RefreshTokenHash == tokenHash
                && s.ExpiresAt > now
                && s.User.AccessStatus == UserAccessStatus.Active, cancellationToken);

    public Task<UserSession?> GetOrDefaultByPreviousRefreshTokenHashAsync(string tokenHash,
        CancellationToken cancellationToken) =>
        Query(QueryTracking.Tracked)
            .Include(s => s.User)
            .FirstOrDefaultAsync(s =>
                s.PreviousRefreshTokenHash == tokenHash
                && s.User.AccessStatus == UserAccessStatus.Active, cancellationToken);

    public Task<bool> IsActiveAsync(Guid sessionId, Guid userId, DateTime now,
        CancellationToken cancellationToken) =>
        Query(QueryTracking.NoTracking)
            .AnyAsync(s => s.Id == sessionId && s.UserId == userId && s.ExpiresAt > now, cancellationToken);

    public async Task<IReadOnlyList<UserSessionRow>> ListActiveByUserAsync(Guid userId, DateTime now,
        CancellationToken cancellationToken) =>
        await Query(QueryTracking.NoTracking)
            .Where(s => s.UserId == userId && s.ExpiresAt > now)
            .OrderByDescending(s => s.LastUsedAt)
            .Select(s => new UserSessionRow(s.Id, s.UserAgent, s.CreatedAt, s.LastUsedAt))
            .ToListAsync(cancellationToken);

    public Task<int> DeleteForUserAsync(Guid userId, IReadOnlyCollection<Guid> sessionIds,
        CancellationToken cancellationToken) =>
        Query(QueryTracking.Tracked)
            .Where(s => s.UserId == userId && sessionIds.Contains(s.Id))
            .ExecuteDeleteAsync(cancellationToken);

    public Task<int> DeleteAllForUserAsync(Guid userId, CancellationToken cancellationToken) =>
        Query(QueryTracking.Tracked)
            .Where(s => s.UserId == userId)
            .ExecuteDeleteAsync(cancellationToken);
}
