using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class ProjectHealthSnapshotRepository(SentinelContext context)
    : CrudEntityWithIdRepository<ProjectHealthSnapshot>(context), IProjectHealthSnapshotRepository
{
    public Task<ProjectHealthSnapshot?> GetOrDefaultForDayAsync(Guid projectId, DateOnly day,
        SingleEntityQueryOptions<ProjectHealthSnapshot> options,
        CancellationToken cancellationToken) =>
        Query(options).FirstOrDefaultAsync(s => s.ProjectId == projectId && s.Day == day, cancellationToken);
}
