namespace Sentinel.Domain.Abstractions.Persistence;

public class QueryableQueryOptions
{
    public required bool AsNoTracking { get; init; }
    public required bool AsSplitQuery { get; init; }
}
