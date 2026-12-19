namespace Sentinel.Domain.Abstractions;

public interface ICurrentSessionProvider
{
    Guid? SessionId { get; }
    string? UserAgent { get; }
}
