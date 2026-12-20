using Microsoft.Extensions.Options;
using Sentinel.Application.Common;
using Sentinel.Application.Options;
using Sentinel.Application.Scanning;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.TestTeamsWebhook;

public class TeamsWebhookTestService(
    IProjectRepository projectRepository,
    IUserRepository userRepository,
    ITeamsNotifier teamsNotifier,
    TeamsAlertMessageBuilder messageBuilder,
    TokenProtector tokenProtector,
    IOptions<FrontendSettings> frontendOptions,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(Guid projectId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result.Unauthorized();

        Project? project = await projectRepository.GetOrDefaultInOrganizationAsync(projectId, organizationId,
            QueryTracking.NoTracking, cancellationToken);

        if (project == null)
            return Result.NotFound(ErrorCodes.ProjectNotFound);

        string? webhookUrl = tokenProtector.Unprotect(project.TeamsWebhookUrl);

        if (string.IsNullOrEmpty(webhookUrl))
            return Result.Error(ErrorCodes.TeamsWebhookNotConfigured);

        IReadOnlyList<EmailRecipient> admins = await userRepository.ListAdminRecipientsAsync(organizationId,
            cancellationToken);
        string culture = admins.FirstOrDefault()?.Culture ?? LanguageValues.Fr;

        TeamsMessage message = messageBuilder.BuildTest(project.Name,
            FrontendLinks.Project(frontendOptions.Value.BaseUrl, project.Id), culture);

        return await teamsNotifier.SendAsync(webhookUrl, message, cancellationToken)
            ? Result.Success()
            : Result.Error(ErrorCodes.TeamsDeliveryFailed);
    }
}
