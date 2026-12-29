using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Sentinel.Application.Auth;
using Sentinel.Application.Auth.Refresh;
using Sentinel.Application.Common;
using Sentinel.Application.Options;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Integration;

[Collection(PostgresCollection.Name)]
public class AuthRefreshServiceTests
{
    private static readonly IOptions<JwtSettings> Settings = Options.Create(new JwtSettings
    {
        Secret = new string('k', 48),
        Issuer = "test-issuer",
        Audience = "test-audience",
        AccessTokenExpirationMinutes = 60,
        RefreshTokenExpirationDays = 7
    });

    private readonly PostgresFixture _fixture;

    public AuthRefreshServiceTests(PostgresFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task ExecuteAsync_ReponseDeRotationPerdue_ReemetUnTokenSansRevoquer()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        RefreshHarness harness = await RefreshHarness.StartAsync(scope);
        string initialToken = harness.CurrentToken;

        (await harness.RefreshAsync(initialToken)).Should().BeTrue();
        string undeliveredToken = harness.CurrentToken;

        (await harness.RefreshAsync(initialToken)).Should().BeTrue("the client never received the rotated token");
        harness.CurrentToken.Should().NotBe(undeliveredToken);

        (await harness.RefreshAsync(harness.CurrentToken)).Should().BeTrue();
    }

    [Fact]
    public async Task ExecuteAsync_RejeuApresLeDelaiDeGrace_RevoqueToutesLesSessions()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        RefreshHarness harness = await RefreshHarness.StartAsync(scope);
        string initialToken = harness.CurrentToken;
        await harness.RefreshAsync(initialToken);
        await harness.AgeRotationAsync(TimeSpan.FromSeconds(31));

        (await harness.RefreshAsync(initialToken)).Should().BeFalse();

        (await scope.Context.UserSessions.CountAsync(TestContext.Current.CancellationToken)).Should().Be(0);
    }

    [Fact]
    public async Task ExecuteAsync_ReemissionPendantLaGrace_NeProlongePasLaFenetre()
    {
        _fixture.EnsureAvailable();

        await using PostgresScope scope = new PostgresScope(_fixture);
        RefreshHarness harness = await RefreshHarness.StartAsync(scope);
        string initialToken = harness.CurrentToken;
        await harness.RefreshAsync(initialToken);
        string supersededToken = harness.CurrentToken;
        await harness.AgeRotationAsync(TimeSpan.FromSeconds(20));
        await harness.RefreshAsync(initialToken);
        await harness.AgeRotationAsync(TimeSpan.FromSeconds(11));

        (await harness.RefreshAsync(supersededToken)).Should().BeFalse();

        (await scope.Context.UserSessions.CountAsync(TestContext.Current.CancellationToken))
            .Should().Be(0, "a replaced token must still trigger replay detection");
    }

    private sealed class RefreshHarness
    {
        private readonly PostgresScope _scope;
        private readonly FakeRefreshTokenStore _store = new();
        private readonly SessionTokenIssuer _issuer;
        private readonly AuthRefreshService _sut;

        private RefreshHarness(PostgresScope scope)
        {
            _scope = scope;
            TokenService tokenService = new(Settings);
            UserSessionRepository sessions = new(scope.Context);
            _issuer = new SessionTokenIssuer(tokenService, sessions, new FakeCurrentSession(),
                new FakeClientAddress(), Settings);
            _sut = new AuthRefreshService(sessions, scope.UnitOfWorkManager, tokenService, _issuer,
                scope.SystemScope, new FakeAuditLogService(), _store, new MemoryCache(new MemoryCacheOptions()),
                NullLogger<AuthRefreshService>.Instance);
        }

        public string CurrentToken => _store.Read()!;

        public static async Task<RefreshHarness> StartAsync(PostgresScope scope)
        {
            User user = scope.NewUser();
            await scope.SeedAsync(scope.NewOrganization(), user);

            RefreshHarness harness = new(scope);
            (_, string refreshToken) = await harness._issuer.StartAsync(user, TestContext.Current.CancellationToken);
            await scope.SeedAsync();
            harness._store.Write(refreshToken);

            return harness;
        }

        public async Task<bool> RefreshAsync(string presentedToken)
        {
            _store.Write(presentedToken);
            _scope.Context.ChangeTracker.Clear();

            Result<LoginResponse> result = await _sut.ExecuteAsync(TestContext.Current.CancellationToken);

            return result.IsSuccess;
        }

        public Task AgeRotationAsync(TimeSpan elapsed) =>
            _scope.Context.UserSessions.ExecuteUpdateAsync(setters => setters.SetProperty(
                session => session.RefreshTokenRotatedAt, session => session.RefreshTokenRotatedAt - elapsed),
                TestContext.Current.CancellationToken);
    }

    private sealed class FakeRefreshTokenStore : IRefreshTokenStore
    {
        private string? _token;

        public string? Read() => _token;

        public void Write(string refreshToken) => _token = refreshToken;

        public void Clear() => _token = null;
    }

    private sealed class FakeCurrentSession : ICurrentSessionProvider
    {
        public Guid? SessionId => null;
        public string? UserAgent => null;
    }

    private sealed class FakeClientAddress : IClientAddressProvider
    {
        public string Current => "203.0.113.7";
    }
}
