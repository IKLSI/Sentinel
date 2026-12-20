using Sentinel.Application.Common;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Notifications;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Projects.UpdateTeamsWebhook;

public class TeamsWebhookUpdateValidator : IValidator
{
    public Task<Result> ValidateAsync(UpdateTeamsWebhookDto model, CancellationToken cancellationToken)
    {
        ValidationErrors errors = new();

        if (!string.IsNullOrWhiteSpace(model.Url) && !TeamsWebhookRules.IsValid(model.Url))
            errors.Add(nameof(model.Url), ValidationCodes.ProjectTeamsWebhookInvalid);

        return Task.FromResult(errors.ToResult());
    }
}
