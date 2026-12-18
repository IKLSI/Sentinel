namespace Sentinel.Domain.Repositories;

public sealed record UserSessionRow(Guid Id, string? UserAgent, DateTime CreatedAt, DateTime LastUsedAt);
