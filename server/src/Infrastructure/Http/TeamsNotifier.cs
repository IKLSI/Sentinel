using System.Net.Http.Json;
using Microsoft.Extensions.Logging;
using Sentinel.Domain.Abstractions;

namespace Sentinel.Infrastructure.Http;

public sealed class TeamsNotifier(IHttpClientFactory httpClientFactory, ILogger<TeamsNotifier> logger)
    : ITeamsNotifier
{
    public async Task<bool> SendAsync(string webhookUrl, TeamsMessage message, CancellationToken cancellationToken)
    {
        try
        {
            HttpClient client = httpClientFactory.CreateClient(HttpClientNames.Teams);
            using HttpResponseMessage response = await client.PostAsJsonAsync(webhookUrl, BuildPayload(message),
                cancellationToken);

            if (response.IsSuccessStatusCode) return true;

            logger.LogWarning("Teams webhook answered {StatusCode}", (int)response.StatusCode);
            return false;
        }
        catch (Exception exception) when (exception is HttpRequestException or TaskCanceledException
            && !cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(exception, "Teams webhook unreachable");
            return false;
        }
    }

    private static object BuildPayload(TeamsMessage message)
    {
        List<object> body =
        [
            new { type = "TextBlock", text = message.Title, weight = "Bolder", size = "Medium", wrap = true },
            new { type = "TextBlock", text = message.Summary, wrap = true, spacing = "Small" }
        ];

        if (message.Facts.Count > 0)
        {
            body.Add(new
            {
                type = "FactSet",
                facts = message.Facts.Select(fact => new { title = fact.Label, value = fact.Value }).ToList()
            });
        }

        body.AddRange(message.Lines.Select(line => (object)new { type = "TextBlock", text = line, wrap = true }));

        return new
        {
            type = "message",
            attachments = new[]
            {
                new
                {
                    contentType = "application/vnd.microsoft.card.adaptive",
                    contentUrl = (string?)null,
                    content = new Dictionary<string, object>
                    {
                        ["$schema"] = "http://adaptivecards.io/schemas/adaptive-card.json",
                        ["type"] = "AdaptiveCard",
                        ["version"] = "1.4",
                        ["body"] = body,
                        ["actions"] = new[]
                        {
                            new { type = "Action.OpenUrl", title = message.LinkLabel, url = message.LinkUrl }
                        }
                    }
                }
            }
        };
    }
}
