namespace Sentinel.Domain.Abstractions.Persistence;

public interface IUnitOfWork : IDisposable
{
    Task<int> CommitAsync(CancellationToken cancellationToken);
}
