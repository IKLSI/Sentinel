using System.Linq.Expressions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;

namespace Sentinel.Domain.Repositories;

public interface IProjectRepository : ICrudEntityWithIdRepository<Project>
{
    Task<Project?> GetOrDefaultInOrganizationAsync(Guid projectId, Guid organizationId,
        SingleEntityQueryOptions<Project> options,
        CancellationToken cancellationToken);

    Task<Project?> GetOrDefaultWithHealthDetailsAsync(Guid projectId, SingleEntityQueryOptions<Project> options,
        CancellationToken cancellationToken);

    Task<Project?> GetOrDefaultInOrganizationWithHealthDetailsAsync(Guid projectId, Guid organizationId,
        CancellationToken cancellationToken);

    Task<Project?> GetOrDefaultInOrganizationWithVulnerableDependenciesAsync(Guid projectId, Guid organizationId,
        CancellationToken cancellationToken);

    Task<Project?> GetOrDefaultInOrganizationWithDependenciesWithoutVulnerabilitiesAsync(Guid projectId,
        Guid organizationId, CancellationToken cancellationToken);

    Task<Project?> GetOrDefaultInOrganizationForFindingAsync(Guid projectId, Guid organizationId, FindingKind kind,
        string findingKey, CancellationToken cancellationToken);

    Task<IReadOnlyList<ProjectSummaryRow>> ListSummariesByHealthRankAsync(Guid organizationId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<Guid>> ListIdsByHealthRankMatchingAsync(Guid organizationId, string nameTerm,
        IReadOnlyCollection<Guid> includedProjectIds, CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> ListWithHealthDetailsByNameAsync(Guid organizationId, int take,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> ListScoringGraphsByIdsAsync(Guid organizationId,
        IReadOnlyCollection<Guid> projectIds, CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> ListNextActionGraphsByIdsAsync(Guid organizationId,
        IReadOnlyCollection<Guid> projectIds, CancellationToken cancellationToken);

    Task<IReadOnlyList<string?>> ListRepositoryUrlsAsync(Guid organizationId, CancellationToken cancellationToken);

    Task<int> CountByOrganizationAsync(Guid organizationId, CancellationToken cancellationToken);

    Task<IReadOnlyList<Guid>> ListIdsByOrganizationAsync(Guid organizationId, CancellationToken cancellationToken);

    Task<IReadOnlyList<Guid>> ListIdsDueForScanAsync(ScanFrequency frequency, DateTime threshold,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<Guid>> ListIdsToRetryAsync(IReadOnlyCollection<string> errorCodes, DateTime threshold,
        CancellationToken cancellationToken);

    Task<bool> ExistsInOrganizationAsync(Guid projectId, Guid organizationId, CancellationToken cancellationToken);

    Task<int> MarkScanFailedAsync(Guid projectId, string errorCode, string? errorDetail, DateTime scannedAt,
        CancellationToken cancellationToken);

    Task<int> MarkAlertedAsync(Guid projectId, DateTime alertedScanAt, CancellationToken cancellationToken);

    Task<int> UpdateInventoryCountsAsync(Guid projectId, ProjectInventoryCounts inventoryCounts,
        CancellationToken cancellationToken);

    Task<int> UpdateHealthAsync(Guid projectId, int healthScore, string healthGrade,
        CancellationToken cancellationToken);

    Task<ProjectBadgeRow?> GetOrDefaultBadgeByTokenAcrossTenantsAsync(string badgeToken,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<TModel>> ListOptionsByNameAsync<TModel>(Guid organizationId,
        Expression<Func<Project, TModel>> projection, CancellationToken cancellationToken);
}
