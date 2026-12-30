using Sentinel.Application.Remediation;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Projects;

public class ProjectDetailContextLoader(
    ITicketRepository ticketRepository,
    IVulnerabilitySuppressionRepository suppressionRepository,
    IVulnerabilityRemediationRepository remediationRepository,
    RemediationAvailability remediationAvailability)
{
    public async Task<ProjectDetailContext> LoadAsync(Project project, CancellationToken cancellationToken)
    {
        IReadOnlyList<FindingTicketRow> findingTickets =
            await ticketRepository.ListFindingLinksByProjectAsync(project.Id, cancellationToken);

        IReadOnlyList<VulnerabilitySuppression> suppressions =
            await suppressionRepository.ListActiveByProjectAsync(project.Id, DateTime.UtcNow, cancellationToken);

        VulnerabilityRemediation? remediation = await remediationRepository.GetOrDefaultByProjectAsync(project.Id,
            RemediationKind.Vulnerabilities, new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        return new ProjectDetailContext(findingTickets, suppressions, remediation,
            await remediationAvailability.IsAvailableForAsync(project, cancellationToken));
    }
}
