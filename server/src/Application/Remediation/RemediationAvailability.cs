using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Remediation;

public class RemediationAvailability(
    IOrganizationRepository organizationRepository,
    IRemediationRunner remediationRunner)
{
    public async Task<bool> IsAvailableForAsync(Project project, CancellationToken cancellationToken)
    {
        if (!remediationRunner.IsConfigured) return false;

        Organization? organization = await organizationRepository.GetOrDefaultAsync(project.OrganizationId,
            new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

        return organization != null
            && RemediationRules.SupportsHost(project, organization)
            && !string.IsNullOrEmpty(organization.ProtectedTokenFor(project.RepositoryType));
    }
}
