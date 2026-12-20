using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.ListSessions;

public class UserSessionListService(
    IUserSessionRepository sessionRepository,
    ICurrentSessionProvider currentSession,
    ITenantContext tenant) : IService
{
    public async Task<Result<List<UserSessionDto>>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.UserId is not Guid userId)
            return Result<List<UserSessionDto>>.Unauthorized();

        IReadOnlyList<UserSessionRow> sessions =
            await sessionRepository.ListActiveByUserAsync(userId, DateTime.UtcNow, cancellationToken);

        return sessions
            .Select(session => new UserSessionDto
            {
                Id = session.Id,
                DeviceLabel = DeviceLabel.From(session.UserAgent),
                CreatedAt = session.CreatedAt,
                LastUsedAt = session.LastUsedAt,
                IsCurrent = session.Id == currentSession.SessionId
            })
            .OrderByDescending(session => session.IsCurrent)
            .ThenByDescending(session => session.LastUsedAt)
            .ToList();
    }
}
