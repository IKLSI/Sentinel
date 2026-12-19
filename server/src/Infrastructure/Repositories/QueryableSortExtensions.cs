using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Abstractions.Persistence;

namespace Sentinel.Infrastructure.Repositories;

internal static class QueryableSortExtensions
{
    public static IOrderedQueryable<T> OrderBy<T, TKey>(this IQueryable<T> query,
        Expression<Func<T, TKey>> key, bool descending) =>
        descending ? Queryable.OrderByDescending(query, key) : Queryable.OrderBy(query, key);

    public static IOrderedQueryable<T> ThenBy<T, TKey>(this IOrderedQueryable<T> query,
        Expression<Func<T, TKey>> key, bool descending) =>
        descending ? Queryable.ThenByDescending(query, key) : Queryable.ThenBy(query, key);

    public static async Task<PagedList<TResult>> ToPagedListAsync<T, TResult>(this IQueryable<T> query,
        Func<IQueryable<T>, IOrderedQueryable<T>> sort, Expression<Func<T, TResult>> selector, int page, int pageSize,
        CancellationToken cancellationToken)
    {
        int totalCount = await query.CountAsync(cancellationToken);

        List<TResult> items = await sort(query)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(selector)
            .ToListAsync(cancellationToken);

        return new PagedList<TResult>(items, totalCount);
    }
}
