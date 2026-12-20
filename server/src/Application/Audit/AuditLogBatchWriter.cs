using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Audit;

public class AuditLogBatchWriter(IAuditLogRepository repository, IUnitOfWorkManager unitOfWorkManager)
{
    public async Task WriteAsync(IReadOnlyList<AuditLog> logs, CancellationToken cancellationToken)
    {
        using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

        await repository.AddRangeAsync(logs, cancellationToken);
        await unitOfWork.CommitAsync(cancellationToken);
    }
}
