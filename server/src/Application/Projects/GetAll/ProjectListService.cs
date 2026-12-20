using Sentinel.Application.Common;
using Sentinel.Application.Dashboard.GetStats;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.GetAll;

public class ProjectListService(
    IProjectRepository projectRepository,
    ProjectNextActionLoader nextActionLoader,
    ITenantContext tenant) : IService
{
    public async Task<Result<List<ProjectSummaryDto>>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<List<ProjectSummaryDto>>.Unauthorized();

        IReadOnlyList<ProjectSummaryRow> projects =
            await projectRepository.ListSummariesByHealthRankAsync(organizationId, cancellationToken);

        IReadOnlyDictionary<Guid, NextActionDto?> nextActions = await nextActionLoader.LoadAsync(organizationId,
            projects.Select(project => project.Id).ToList(), cancellationToken);

        return projects.Select(project => ToDto(project, nextActions.GetValueOrDefault(project.Id))).ToList();
    }

    private static ProjectSummaryDto ToDto(ProjectSummaryRow project, NextActionDto? nextAction) => new()
    {
        Id = project.Id,
        Name = project.Name,
        RepositoryUrl = project.RepositoryUrl,
        Branch = project.Branch,
        RootPath = project.RootPath,
        RepositoryType = project.RepositoryType.ToString(),
        LastScanAt = project.LastScanAt,
        LastScanError = project.LastScanError,
        HealthScore = project.HealthScore,
        HealthGrade = project.HealthGrade,
        Coverage = project.Coverage.ToString(),
        ScanFrequency = project.ScanFrequency.ToString(),
        TotalDependencies = project.TotalDependencies,
        CriticalVulnerabilities = project.CriticalVulnerabilities,
        TotalVulnerabilities = project.TotalVulnerabilities,
        KnownExploitedVulnerabilities = project.KnownExploitedVulnerabilities,
        TotalTickets = project.TotalTickets,
        TeamsWebhookConfigured = project.TeamsWebhookConfigured,
        NextAction = nextAction
    };
}
