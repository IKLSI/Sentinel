using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Scanning;

public class ProjectInventoryWriter(
    IDependencyRepository dependencyRepository,
    IVulnerabilityRepository vulnerabilityRepository,
    IRuntimeRepository runtimeRepository,
    IUnitOfWorkManager unitOfWorkManager)
{
    public async Task ReconcileInventoryAsync(Project project, ScanOutcome outcome,
        CancellationToken cancellationToken)
    {
        Guid projectId = project.Id;
        IReadOnlyList<Dependency> dependencies = outcome.Dependencies;
        IReadOnlyList<Runtime> runtimes = outcome.Runtimes;

        foreach (Dependency dependency in dependencies) dependency.OrganizationId = project.OrganizationId;
        foreach (Runtime runtime in runtimes) runtime.OrganizationId = project.OrganizationId;

        InventoryCarryOver.ApplyPackageMetadata(dependencies,
            await dependencyRepository.ListPackageMetadataByProjectAsync(projectId, cancellationToken));
        InventoryCarryOver.ApplyRuntimeLifecycle(runtimes,
            await runtimeRepository.ListLifecycleByProjectAsync(projectId, cancellationToken));

        await unitOfWorkManager.ExecuteInTransactionAsync(async token =>
        {
            IReadOnlyList<Dependency> existingDependencies =
                await dependencyRepository.ListTrackedByProjectAsync(projectId, token);
            IReadOnlyList<Runtime> existingRuntimes = await runtimeRepository.ListTrackedByProjectAsync(projectId, token);

            InventoryChanges<Dependency> dependencyChanges = InventoryReconciliation.ReconcileDependencies(
                existingDependencies, outcome.Manifests is { } manifests
                    ? InventoryRetention.CompleteDependencies(existingDependencies, dependencies, manifests)
                    : dependencies);
            InventoryChanges<Runtime> runtimeChanges = InventoryReconciliation.ReconcileRuntimes(
                existingRuntimes, outcome.Manifests is { } runtimeManifests
                    ? InventoryRetention.CompleteRuntimes(existingRuntimes, runtimes, runtimeManifests)
                    : runtimes);

            await dependencyRepository.DeleteByIdsAsync(dependencyChanges.RemovedIds, token);
            await runtimeRepository.DeleteByIdsAsync(runtimeChanges.RemovedIds, token);
            await dependencyRepository.AddRangeAsync(dependencyChanges.Added, token);
            await runtimeRepository.AddRangeAsync(runtimeChanges.Added, token);
        }, cancellationToken);
    }

    public async Task StageVulnerabilityChangesAsync(IReadOnlyList<VulnerabilityScanResult> results,
        CancellationToken cancellationToken)
    {
        foreach (VulnerabilityScanResult result in results)
        {
            if (result.Status is { } status) result.Dependency.Status = status;

            foreach (Vulnerability resolved in result.ResolvedVulnerabilities)
            {
                result.Dependency.Vulnerabilities.Remove(resolved);
                vulnerabilityRepository.Remove(resolved);
            }

            foreach (Vulnerability added in result.NewVulnerabilities)
            {
                result.Dependency.Vulnerabilities.Add(added);
                await vulnerabilityRepository.AddAsync(added, cancellationToken);
            }
        }
    }

    public static void StageRuntimeChanges(IReadOnlyList<RuntimeEolResult> results)
    {
        foreach (RuntimeEolResult result in results)
        {
            if (result.IsEol is { } isEol) result.Runtime.IsEol = isEol;
            if (result.EolDate is { } eolDate) result.Runtime.EolDate = eolDate;
        }
    }

    public async Task SaveAsync(CancellationToken cancellationToken)
    {
        using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

        await unitOfWork.CommitAsync(cancellationToken);
    }
}
