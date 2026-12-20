using Microsoft.Extensions.Logging;
using Sentinel.Application.Scanning;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Jobs;

public record TeamsAlertPayload(
    string OrganizationName,
    string ProjectName,
    string ProjectUrl,
    string Culture,
    bool IsFirstScan,
    IReadOnlyList<VulnerabilityAlertEntry> Entries);

public class SendTeamsAlertJob(
    IProjectRepository projectRepository,
    ITeamsNotifier teamsNotifier,
    TeamsAlertMessageBuilder messageBuilder,
    TokenProtector tokenProtector,
    ISystemScope systemScope,
    ILogger<SendTeamsAlertJob> logger)
{
    public async Task ExecuteAsync(Guid projectId, TeamsAlertPayload payload, CancellationToken cancellationToken)
    {
        string? protectedUrl;

        using (systemScope.Enter())
        {
            Project? project = await projectRepository.GetOrDefaultAsync(projectId,
                new() { AsNoTracking = true, AsSplitQuery = false, Includes = null },
                cancellationToken);
            protectedUrl = project?.TeamsWebhookUrl;
        }

        if (string.IsNullOrEmpty(protectedUrl))
        {
            logger.LogInformation("Project {ProjectId} has no Teams webhook anymore, alert skipped", projectId);
            return;
        }

        string? webhookUrl = tokenProtector.Unprotect(protectedUrl);

        if (string.IsNullOrEmpty(webhookUrl))
        {
            logger.LogWarning("Teams webhook of project {ProjectId} cannot be decrypted", projectId);
            return;
        }

        TeamsMessage message = messageBuilder.BuildAlert(payload.OrganizationName, payload.ProjectName,
            payload.ProjectUrl, payload.Culture, payload.IsFirstScan, payload.Entries);

        if (!await teamsNotifier.SendAsync(webhookUrl, message, cancellationToken))
            throw new InvalidOperationException($"Teams delivery failed for project {projectId}");
    }
}
