using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;

namespace Sentinel.API.Services;

public class CurrentSessionProvider(IHttpContextAccessor httpContextAccessor) : ICurrentSessionProvider
{
    public Guid? SessionId =>
        Guid.TryParse(httpContextAccessor.HttpContext?.User.FindFirst(ClaimNames.SessionId)?.Value,
            out Guid sessionId)
            ? sessionId
            : null;

    public string? UserAgent
    {
        get
        {
            string? userAgent = httpContextAccessor.HttpContext?.Request.Headers.UserAgent.ToString();

            return string.IsNullOrWhiteSpace(userAgent) ? null : userAgent;
        }
    }
}
