namespace Sentinel.Domain.Abstractions.Persistence;

public interface IUnitOfWorkManager
{
    IUnitOfWork NewUnitOfWork();

    Task ExecuteInTransactionAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken);
}
