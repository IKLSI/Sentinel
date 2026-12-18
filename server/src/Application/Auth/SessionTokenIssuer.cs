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
        session.PreviousRefreshTokenHash = session.RefreshTokenHash;

        string refreshToken = Renew(session, DateTime.UtcNow);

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
