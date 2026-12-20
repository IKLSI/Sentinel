using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Sentinel.Domain.Abstractions.Persistence;

namespace Sentinel.Infrastructure.Data;

public class UnitOfWorkManager : IUnitOfWorkManager
{
    private readonly SentinelContext _context;

    public UnitOfWorkManager(SentinelContext context)
    {
        _context = context;
    }

    public IUnitOfWork NewUnitOfWork() => new UnitOfWork(_context);

    public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> operation,
        CancellationToken cancellationToken)
    {
        IExecutionStrategy strategy = _context.Database.CreateExecutionStrategy();

        await strategy.ExecuteAsync(async () =>
        {
            _context.ChangeTracker.Clear();

            await using IDbContextTransaction transaction =
                await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                await operation(cancellationToken);
                await _context.SaveChangesAsync(cancellationToken);
            }
            catch (DbUpdateException exception) when (UnitOfWork.IsUniqueViolation(exception))
            {
                throw new UniqueConstraintViolationException(exception);
            }

            await transaction.CommitAsync(cancellationToken);
        });
    }
}
