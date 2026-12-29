using Microsoft.Extensions.Options;
using Sentinel.Application.Options;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Auth;

public class SessionTokenIssuer(
    TokenService tokenService,
    IUserSessionRepository sessionRepository,
    ICurrentSessionProvider currentSession,
    IClientAddressProvider clientAddress,
    IOptions<JwtSettings> jwtOptions)
{
    private const int UserAgentMaxLength = 512;
    private const int IpAddressMaxLength = 64;
    private static readonly TimeSpan RotationGrace = TimeSpan.FromSeconds(30);

    public async Task<(string AccessToken, string RefreshToken)> StartAsync(User user,
        CancellationToken cancellationToken)
    {
        DateTime now = DateTime.UtcNow;
        UserSession session = new()
        {
            UserId = user.Id,
            OrganizationId = user.OrganizationId,
            CreatedAt = now,
            UserAgent = Truncate(currentSession.UserAgent, UserAgentMaxLength),
            IpAddress = Truncate(clientAddress.Current, IpAddressMaxLength)
        };

        string refreshToken = Renew(session, now);

        await sessionRepository.AddAsync(session, cancellationToken);

        return (tokenService.GenerateAccessToken(user, session.Id), refreshToken);
    }

    public (string AccessToken, string RefreshToken) Rotate(UserSession session)
    {
        DateTime now = DateTime.UtcNow;
        session.RefreshTokenRotatedAt = now;

        return Reissue(session, now);
    }

    public (string AccessToken, string RefreshToken) ReplaceUndelivered(UserSession session) =>
        Reissue(session, DateTime.UtcNow);

    public static bool IsWithinRotationGrace(UserSession session, DateTime now) =>
        session.RefreshTokenRotatedAt is DateTime rotatedAt
        && now - rotatedAt <= RotationGrace
        && session.ExpiresAt > now;

    private (string AccessToken, string RefreshToken) Reissue(UserSession session, DateTime now)
    {
        session.PreviousRefreshTokenHash = session.RefreshTokenHash;

        string refreshToken = Renew(session, now);

        return (tokenService.GenerateAccessToken(session.User, session.Id), refreshToken);
    }

    private string Renew(UserSession session, DateTime now)
    {
        string refreshToken = tokenService.GenerateRefreshToken();

        session.RefreshTokenHash = tokenService.HashRefreshToken(refreshToken);
        session.ExpiresAt = now.AddDays(RefreshTokenLifetime.DaysFor(jwtOptions.Value));
        session.LastUsedAt = now;

        return refreshToken;
    }

    private static string? Truncate(string? value, int maxLength) =>
        value is { Length: > 0 } && value.Length > maxLength ? value[..maxLength] : value;
}
