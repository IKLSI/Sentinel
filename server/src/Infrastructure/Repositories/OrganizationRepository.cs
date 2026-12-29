using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class OrganizationRepository(SentinelContext context)
    : CrudEntityWithIdRepository<Organization>(context), IOrganizationRepository
{
    public Task<bool> ExistsBySlugAsync(string slug, CancellationToken cancellationToken) =>
        Query(NoTracking).AnyAsync(o => o.Slug == slug, cancellationToken);

    public Task LockForUpdateAsync(Guid organizationId, CancellationToken cancellationToken) =>
        Context.Database.ExecuteSqlAsync(
            $"""SELECT 1 FROM "Organizations" WHERE "Id" = {organizationId} FOR UPDATE""",
            cancellationToken);

    public async Task<int> AllocateTicketNumbersAsync(Guid organizationId, int count,
        CancellationToken cancellationToken)
    {
        List<int> lastNumbers = await Context.Database.SqlQuery<int>(
                $"""
                 UPDATE "Organizations"
                 SET "TicketCounter" = "TicketCounter" + {count}
                 WHERE "Id" = {organizationId}
                 RETURNING "TicketCounter" AS "Value"
                 """)
            .ToListAsync(cancellationToken);

        return lastNumbers.Single() - count + 1;
    }

    public async Task<bool> TryConsumeRemediationAsync(Guid organizationId, DateOnly month, int monthlyLimit,
        CancellationToken cancellationToken)
    {
        int updatedRows = await Context.Database.ExecuteSqlAsync(
            $"""
             UPDATE "Organizations"
             SET "RemediationQuotaUsed" = CASE
                     WHEN "RemediationQuotaMonth" = {month} THEN "RemediationQuotaUsed" + 1
                     ELSE 1
                 END,
                 "RemediationQuotaMonth" = {month}
             WHERE "Id" = {organizationId}
               AND ("RemediationQuotaMonth" IS DISTINCT FROM {month} OR "RemediationQuotaUsed" < {monthlyLimit})
             """,
            cancellationToken);

        return updatedRows == 1;
    }
}
