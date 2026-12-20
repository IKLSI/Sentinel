using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public abstract class CrudEntityWithIdRepository<TEntity>(SentinelContext context)
    : ICrudEntityWithIdRepository<TEntity>
    where TEntity : class, IEntityWithId
{
    protected static readonly QueryableQueryOptions Tracked = new() { AsNoTracking = false, AsSplitQuery = false };
    protected static readonly QueryableQueryOptions NoTracking = new() { AsNoTracking = true, AsSplitQuery = false };

    protected SentinelContext Context { get; } = context;

    protected IQueryable<TEntity> Query(QueryableQueryOptions options) => Context.Set<TEntity>().Apply(options);

    protected IQueryable<TEntity> Query(SingleEntityQueryOptions<TEntity> options) =>
        Context.Set<TEntity>().Apply(options);

    public Task<TEntity?> GetOrDefaultAsync(Guid id, SingleEntityQueryOptions<TEntity> options,
        CancellationToken cancellationToken) =>
        Query(options).FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);

    public async Task AddAsync(TEntity entity, CancellationToken cancellationToken) =>
        await Context.Set<TEntity>().AddAsync(entity, cancellationToken);

    public async Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken cancellationToken) =>
        await Context.Set<TEntity>().AddRangeAsync(entities, cancellationToken);

    public void Remove(TEntity entity) => Context.Set<TEntity>().Remove(entity);
}
