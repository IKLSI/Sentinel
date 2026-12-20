using Microsoft.EntityFrameworkCore;
using Npgsql;
using Sentinel.Domain.Abstractions.Persistence;

namespace Sentinel.Infrastructure.Data;

public class UnitOfWork : IUnitOfWork
{
    private readonly SentinelContext _context;
    private bool _committed;
    private bool _disposed;

    internal UnitOfWork(SentinelContext context)
    {
        _context = context;
    }

    public async Task<int> CommitAsync(CancellationToken cancellationToken)
    {
        if (_committed)
            throw new InvalidOperationException(
                "This unit of work has already been committed: open a new one, or use ExecuteInTransactionAsync to group several saves in a single transaction");

        int affectedRows;

        try
        {
            affectedRows = await _context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (IsUniqueViolation(exception))
        {
            throw new UniqueConstraintViolationException(exception);
        }
        catch (DbUpdateException exception) when (exception is not DbUpdateConcurrencyException)
        {
            throw new PersistenceException("The database save was rejected", exception);
        }

        _committed = true;

        return affectedRows;
    }

    internal static bool IsUniqueViolation(DbUpdateException exception) =>
        exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };

    public void Dispose()
    {
        if (_disposed) return;

        _disposed = true;

        if (!_committed)
            _context.ChangeTracker.Clear();
    }
}
