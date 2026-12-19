using FluentAssertions;
using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Auth.AccountState;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class AccountSessionValidatorTests
{
    private readonly MemoryCache _cache = new(new MemoryCacheOptions());

    [Fact]
    public async Task IsSessionValidAsync_ActiveUserWithCurrentTokenVersion_ReturnsTrue()
    {
        using TestScope scope = new TestScope();
        UserSession session = NewSession(scope);
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Active, tokenVersion: 3), session);

        bool valid = await NewValidator(scope).IsSessionValidAsync(scope.UserId, 3, session.Id,
            CancellationToken.None);

        valid.Should().BeTrue();
    }

    [Fact]
    public async Task IsSessionValidAsync_RevokedTokenVersion_ReturnsFalse()
    {
        using TestScope scope = new TestScope();
        UserSession session = NewSession(scope);
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Active, tokenVersion: 4), session);

        bool valid = await NewValidator(scope).IsSessionValidAsync(scope.UserId, 3, session.Id,
            CancellationToken.None);

        valid.Should().BeFalse();
    }

    [Fact]
    public async Task IsSessionValidAsync_SuspendedUser_ReturnsFalse()
    {
        using TestScope scope = new TestScope();
        UserSession session = NewSession(scope);
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Suspended, tokenVersion: 1), session);

        bool valid = await NewValidator(scope).IsSessionValidAsync(scope.UserId, 1, session.Id,
            CancellationToken.None);

        valid.Should().BeFalse();
    }

    [Fact]
    public async Task IsSessionValidAsync_RevokedSession_ReturnsFalse()
    {
        using TestScope scope = new TestScope();
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Active, tokenVersion: 1));

        bool valid = await NewValidator(scope).IsSessionValidAsync(scope.UserId, 1, Guid.NewGuid(),
            CancellationToken.None);

        valid.Should().BeFalse();
    }

    [Fact]
    public async Task IsSessionValidAsync_ExpiredSession_ReturnsFalse()
    {
        using TestScope scope = new TestScope();
        UserSession session = NewSession(scope);
        session.ExpiresAt = DateTime.UtcNow.AddMinutes(-1);
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Active, tokenVersion: 1), session);

        bool valid = await NewValidator(scope).IsSessionValidAsync(scope.UserId, 1, session.Id,
            CancellationToken.None);

        valid.Should().BeFalse();
    }

    [Fact]
    public async Task IsSessionValidAsync_SessionOfAnotherUser_ReturnsFalse()
    {
        using TestScope scope = new TestScope();
        UserSession session = NewSession(scope);
        session.UserId = Guid.NewGuid();
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Active, tokenVersion: 1), session);

        bool valid = await NewValidator(scope).IsSessionValidAsync(scope.UserId, 1, session.Id,
            CancellationToken.None);

        valid.Should().BeFalse();
    }

    [Fact]
    public async Task IsSessionValidAsync_UnknownUser_ReturnsFalseWithoutCaching()
    {
        using TestScope scope = new TestScope();

        bool valid = await NewValidator(scope).IsSessionValidAsync(Guid.NewGuid(), 0, Guid.NewGuid(),
            CancellationToken.None);

        valid.Should().BeFalse();
        _cache.Count.Should().Be(0);
    }

    [Fact]
    public async Task IsSessionValidAsync_CachesTheAccountStateAndSessionUntilInvalidated()
    {
        using TestScope scope = new TestScope();
        UserSession session = NewSession(scope);
        await scope.SeedAsync(NewUser(scope, UserAccessStatus.Active, tokenVersion: 1), session);
        AccountSessionValidator sut = NewValidator(scope);

        await sut.IsSessionValidAsync(scope.UserId, 1, session.Id, CancellationToken.None);

        _cache.TryGetValue(CacheKeys.AuthAccount(scope.UserId), out object? cached).Should().BeTrue();
        cached.Should().NotBeNull();
        _cache.TryGetValue(CacheKeys.AuthSession(session.Id), out object? cachedSession).Should().BeTrue();
        cachedSession.Should().Be(scope.UserId);
    }

    private AccountSessionValidator NewValidator(TestScope scope) =>
        new(scope.Users, scope.Sessions, new FakeSystemScope(), _cache);

    private static UserSession NewSession(TestScope scope) => new()
    {
        UserId = scope.UserId,
        OrganizationId = scope.OrganizationId,
        RefreshTokenHash = Guid.NewGuid().ToString("N"),
        ExpiresAt = DateTime.UtcNow.AddDays(7)
    };

    private static User NewUser(TestScope scope, UserAccessStatus accessStatus, int tokenVersion) => new()
    {
        Id = scope.UserId,
        OrganizationId = scope.OrganizationId,
        Email = $"session-{scope.UserId:N}@test.fr",
        FirstName = "Session",
        LastName = "Test",
        PasswordHash = "hash",
        Role = UserRole.Developer,
        AccessStatus = accessStatus,
        TokenVersion = tokenVersion
    };
}
