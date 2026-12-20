using Sentinel.Application.Common;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Settings.GetIntegrations;

public class IntegrationSettingsGetService(
    IOrganizationRepository organizationRepository,
    TokenProtector tokenProtector,
    ITenantContext tenant) : IService
{
    public async Task<Result<IntegrationSettingsDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<IntegrationSettingsDto>.Unauthorized();

        Organization? organization = await organizationRepository.GetOrDefaultAsync(organizationId,
            QueryTracking.NoTracking, cancellationToken);

        if (organization == null)
            return Result<IntegrationSettingsDto>.NotFound();

        return new IntegrationSettingsDto
        {
            HasGithubToken = !string.IsNullOrEmpty(organization.GithubToken),
            GithubTokenHint = TokenHint.Of(tokenProtector.Unprotect(organization.GithubToken)),
            HasGitlabToken = !string.IsNullOrEmpty(organization.GitlabToken),
            GitlabTokenHint = TokenHint.Of(tokenProtector.Unprotect(organization.GitlabToken)),
            GitlabBaseUrl = organization.ToGitLabInstance().BaseUrl,
        };
    }
}
