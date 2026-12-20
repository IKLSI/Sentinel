using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Abstractions.Persistence;

namespace Sentinel.Infrastructure.Repositories;

internal static class QueryOptionsExtensions
{
    public static IQueryable<T> Apply<T>(this IQueryable<T> query, QueryableQueryOptions options) where T : class
    {
        if (options.AsSplitQuery)
        {
            query = query.AsSplitQuery();
        }

        if (options.AsNoTracking)
        {
            query = query.AsNoTracking();
        }

        return query;
    }

    public static IQueryable<T> Apply<T>(this IQueryable<T> query, SingleEntityQueryOptions<T> options) where T : class
    {
        query = query.Apply(options.ToQueryableQueryOptions());

        if (options.Includes != null)
        {
            query = options.Includes(query);
        }

        return query;
    }
}
