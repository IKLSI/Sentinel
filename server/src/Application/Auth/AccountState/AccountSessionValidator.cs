using Microsoft.Extensions.Caching.Memory;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Auth.AccountState;

public class AccountSessionValidator(
    IUserRepository userRepository,
    IUserSessionRepository sessionRepository,
    ISystemScope systemScope,
    IMemoryCache cache)
{
    public async Task<bool> IsSessionValidAsync(Guid userId, int tokenVersion, Guid sessionId,
        CancellationToken cancellationToken)
    {
        UserAccountStateRow? account = await GetAccountStateAsync(userId, cancellationToken);

        return account is { AccessStatus: UserAccessStatus.Active }
            && account.TokenVersion == tokenVersion
            && await IsSessionActiveAsync(userId, sessionId, cancellationToken);
    }

    private async Task<bool> IsSessionActiveAsync(Guid userId, Guid sessionId, CancellationToken cancellationToken)
    {
        string cacheKey = CacheKeys.AuthSession(sessionId);

        if (cache.TryGetValue(cacheKey, out Guid cachedUserId)) return cachedUserId == userId;

        bool isActive;

        using (systemScope.Enter())
        {
            isActive = await sessionRepository.ExistsActiveAsync(sessionId, userId, DateTime.UtcNow, cancellationToken);
        }

        if (!isActive) return false;

        cache.Set(cacheKey, userId, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = CacheKeys.AuthAccountTtl,
            Priority = CacheItemPriority.High,
            Size = 1
        });

        return true;
    }

    private async Task<UserAccountStateRow?> GetAccountStateAsync(Guid userId, CancellationToken cancellationToken)
    {
        string cacheKey = CacheKeys.AuthAccount(userId);

        if (cache.TryGetValue(cacheKey, out UserAccountStateRow? cached)) return cached;

        UserAccountStateRow? account;

        using (systemScope.Enter())
        {
            account = await userRepository.GetOrDefaultAccountStateAsync(userId, cancellationToken);
        }

        if (account == null) return null;

        cache.Set(cacheKey, account, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = CacheKeys.AuthAccountTtl,
            Priority = CacheItemPriority.High,
            Size = 1
        });

        return account;
    }
}
