using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public sealed record ApiKeyAuthenticationRow(
    Guid ApiKeyId,
    DateTime? ExpiresAt,
    DateTime? LastUsedAt,
    Guid UserId,
    string Email,
    UserRole Role,
    UserAccessStatus AccessStatus,
    Guid OrganizationId);
