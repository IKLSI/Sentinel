using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Sentinel.Application.Auth;
using Sentinel.Application.Options;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Tests.Helpers;

namespace Sentinel.Tests.Services;

public class SessionTokenIssuerTests
{
    private const string UserAgent = "Mozilla/5.0 (Windows NT 10.0) Chrome/131.0.0.0 Safari/537.36";

    private static readonly JwtSettings Settings = new()
    {
        Secret = new string('k', 48),
        Issuer = "test-issuer",
        Audience = "test-audience",
        AccessTokenExpirationMinutes = 60,
        RefreshTokenExpirationDays = 7
    };

    private readonly TokenService _tokenService = new(Options.Create(Settings));

    [Fact]
    public async Task StartAsync_OuvreUneNouvelleSessionSansToucherAuxAutres()
    {
        using TestScope scope = new TestScope();
        User user = NewUser(scope);
        SessionTokenIssuer sut = NewSut(scope);

        (_, string firstToken) = await sut.StartAsync(user, CancellationToken.None);
        (_, string secondToken) = await sut.StartAsync(user, CancellationToken.None);
        await scope.Context.SaveChangesAsync(TestContext.Current.CancellationToken);

        List<UserSession> sessions = await scope.Context.UserSessions.ToListAsync(TestContext.Current.CancellationToken);
        sessions.Should().HaveCount(2);
        sessions.Select(session => session.RefreshTokenHash).Should().BeEquivalentTo(
            [_tokenService.HashRefreshToken(firstToken), _tokenService.HashRefreshToken(secondToken)]);
        sessions.Should().AllSatisfy(session =>
        {
            session.UserId.Should().Be(user.Id);
            session.OrganizationId.Should().Be(user.OrganizationId);
            session.UserAgent.Should().Be(UserAgent);
            session.ExpiresAt.Should().BeCloseTo(DateTime.UtcNow.AddDays(7), TimeSpan.FromMinutes(1));
        });
    }

    [Fact]
    public void Rotate_ConserveLAncienHashPourDetecterLeRejeu()
    {
        using TestScope scope = new TestScope();
        UserSession session = new() { User = NewUser(scope), RefreshTokenHash = "ancien" };

        (_, string refreshToken) = NewSut(scope).Rotate(session);

        session.PreviousRefreshTokenHash.Should().Be("ancien");
        session.RefreshTokenHash.Should().Be(_tokenService.HashRefreshToken(refreshToken));
    }

    private SessionTokenIssuer NewSut(TestScope scope) =>
        new(_tokenService, scope.Sessions, new FakeCurrentSession(), new FakeClientAddress(),
            Options.Create(Settings));

    private static User NewUser(TestScope scope) => new()
    {
        Id = scope.UserId,
        OrganizationId = scope.OrganizationId,
        Email = "session@test.fr",
        PasswordHash = "hash"
    };

    private sealed class FakeCurrentSession : ICurrentSessionProvider
    {
        public Guid? SessionId => null;
        public string? UserAgent => SessionTokenIssuerTests.UserAgent;
    }

    private sealed class FakeClientAddress : IClientAddressProvider
    {
        public string Current => "203.0.113.7";
    }
}
