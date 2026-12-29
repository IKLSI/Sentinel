using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;

namespace Sentinel.Infrastructure.Repositories;

public class DependencyRepository(SentinelContext context)
    : CrudEntityWithIdRepository<Dependency>(context), IDependencyRepository
{
    public async Task<IReadOnlyList<Dependency>> ListTrackedByProjectAsync(Guid projectId,
        CancellationToken cancellationToken) =>
        await Query(Tracked)
            .Where(d => d.ProjectId == projectId)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Dependency>> ListCountableByProjectAsync(Guid projectId,
        CancellationToken cancellationToken) =>
        await Query(NoTracking)
            .AsSplitQuery()
            .Where(d => d.ProjectId == projectId)
            .Select(d => new Dependency
            {
                Ecosystem = d.Ecosystem,
                CurrentVersion = d.CurrentVersion,
                LatestVersion = d.LatestVersion,
                IsVersionPinned = d.IsVersionPinned,
                Status = d.Status,
                IsDeprecated = d.IsDeprecated,
                IsDirect = d.IsDirect,
                Type = d.Type,
                Vulnerabilities = d.Vulnerabilities
                    .Select(v => new Vulnerability
                    {
                        Id = v.Id,
                        PackageName = v.PackageName,
                        CveId = v.CveId,
                        Severity = v.Severity,
                        IsKnownExploited = v.IsKnownExploited
                    })
                    .ToList()
            })
            .ToListAsync(cancellationToken);

    public async Task<int> DeleteByIdsAsync(IReadOnlyCollection<Guid> ids, CancellationToken cancellationToken)
    {
        if (ids.Count == 0) return 0;

        return await Query(Tracked)
            .Where(d => ids.Contains(d.Id))
            .ExecuteDeleteAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<PackageMetadataRow>> ListPackageMetadataByProjectAsync(Guid projectId,
        CancellationToken cancellationToken) =>
        await Query(NoTracking)
            .Where(d => d.ProjectId == projectId)
            .Select(d => new PackageMetadataRow(d.Ecosystem, d.Name, d.LatestVersion, d.Publisher, d.License,
                d.IsDeprecated))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<DependencyMatchRow>> SearchByNameAsync(Guid organizationId,
        string nameTerm, int take, CancellationToken cancellationToken) =>
        await SearchByName(organizationId, nameTerm, take).ToListAsync(cancellationToken);

    internal IQueryable<DependencyMatchRow> SearchByName(Guid organizationId, string nameTerm, int take)
    {
        string pattern = SearchPattern.Like(nameTerm);

        return Query(NoTracking)
            .Where(d => d.OrganizationId == organizationId && EF.Functions.ILike(d.Name, pattern, SearchPattern.EscapeCharacter))
            .OrderBy(d => d.ProjectId)
            .ThenByDescending(d => d.Status == DependencyStatus.Vulnerable)
            .ThenByDescending(d => d.IsDirect)
            .ThenBy(d => d.Name)
            .Take(take)
            .Select(d => new DependencyMatchRow(d.ProjectId, d.Name, d.CurrentVersion, d.Ecosystem, d.Status,
                d.IsDirect));
    }
}
