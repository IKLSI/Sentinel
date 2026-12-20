namespace Sentinel.Domain.Abstractions.Persistence;

public class SingleEntityQueryOptions<T>
{
    public required bool AsNoTracking { get; init; }
    public required bool AsSplitQuery { get; init; }
    public required Func<IQueryable<T>, IQueryable<T>>? Includes { get; init; }

    public QueryableQueryOptions ToQueryableQueryOptions() => new()
    {
        AsNoTracking = AsNoTracking,
        AsSplitQuery = AsSplitQuery
    };
}
