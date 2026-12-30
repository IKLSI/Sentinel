using Sentinel.Application.Abstractions;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Remediation.LibraryUpdates;

public class LibraryUpdatesGetService(
    IProjectRepository projectRepository,
    IVulnerabilityRemediationRepository remediationRepository,
    RemediationAvailability remediationAvailability,
    ITenantContext tenant) : IService
{
    public async Task<Result<LibraryUpdatesDto>> ExecuteAsync(Guid projectId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<LibraryUpdatesDto>.Unauthorized();

        Project? project = await projectRepository.GetOrDefaultInOrganizationWithHealthDetailsAsync(projectId,
            organizationId, cancellationToken);

        if (project == null)
            return Result<LibraryUpdatesDto>.NotFound(ErrorCodes.ProjectNotFound);

        VulnerabilityRemediation? remediation = await remediationRepository.GetOrDefaultByProjectAsync(projectId,
            RemediationKind.Libraries, new() { AsNoTracking = true, AsSplitQuery = false, Includes = null },
            cancellationToken);

        ILookup<bool, LibraryUpdateDto> updatesByMajor = RemediationRules.LibraryUpdates(project.Dependencies)
            .ToLookup(target => target.IsMajorUpgrade, ToDto);

        return new LibraryUpdatesDto
        {
            Minor = updatesByMajor[false].ToList(),
            Major = updatesByMajor[true].ToList(),
            Available = await remediationAvailability.IsAvailableForAsync(project, cancellationToken),
            Remediation = remediation == null ? null : RemediationMapper.ToDto(remediation)
        };
    }

    private static LibraryUpdateDto ToDto(RemediationTarget target) => new()
    {
        Key = target.Key,
        Name = target.PackageName,
        CurrentVersion = string.Join(", ", target.CurrentVersions),
        TargetVersion = target.TargetVersion
    };
}
