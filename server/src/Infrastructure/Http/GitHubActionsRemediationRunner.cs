using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Parsing;

namespace Sentinel.Infrastructure.Http;

public class GitHubActionsRemediationRunner(
    IHttpClientFactory httpClientFactory,
    IOptions<RemediationSettings> settings,
    ILogger<GitHubActionsRemediationRunner> logger) : IRemediationRunner
{
    public const string RunNamePrefix = "Sentinel remediation ";
    private const string GitHubApiBaseUrl = "https://api.github.com";
    private const string GitHubJsonMediaType = "application/vnd.github+json";
    private const int MaxRunLookupPages = 5;
    private const int RunLookupPageSize = 50;

    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(settings.Value.GitHubToken)
        && settings.Value.WorkflowRepository.Split('/') is [{ Length: > 0 }, { Length: > 0 }]
        && !string.IsNullOrWhiteSpace(settings.Value.WorkflowFile)
        && !string.IsNullOrWhiteSpace(settings.Value.WorkflowRef)
        && Uri.TryCreate(settings.Value.CallbackBaseUrl, UriKind.Absolute, out Uri? callback)
        && callback.Scheme == Uri.UriSchemeHttps;

    public async Task<string?> StartAsync(Guid remediationId, string configTicket, string completionTicket,
        CancellationToken cancellationToken)
    {
        if (!IsConfigured) return null;

        string dispatchId = Guid.NewGuid().ToString("N");
        string runUrl = $"{settings.Value.CallbackBaseUrl.TrimEnd('/')}/api/remediation-runs/{remediationId}";

        try
        {
            if (!await IsWorkflowRepositoryPrivateAsync(cancellationToken))
            {
                logger.LogError(
                    "Remediation dispatch refused for {RemediationId}: workflow repository {Repository} is not private, run inputs and logs would be public",
                    remediationId, settings.Value.WorkflowRepository);
                return null;
            }

            using HttpRequestMessage request = BuildRequest(HttpMethod.Post, $"{WorkflowUrl()}/dispatches");
            request.Content = JsonContent.Create(new
            {
                @ref = settings.Value.WorkflowRef,
                inputs = new Dictionary<string, string>
                {
                    ["dispatch_id"] = dispatchId,
                    ["config_url"] = $"{runUrl}/config",
                    ["ticket"] = configTicket,
                    ["completion_url"] = $"{runUrl}/completion",
                    ["completion_ticket"] = completionTicket
                }
            });

            using HttpResponseMessage response = await httpClientFactory
                .CreateClient(HttpClientNames.RemediationRunner)
                .SendAsync(request, cancellationToken);

            if (response.IsSuccessStatusCode) return dispatchId;

            logger.LogWarning("GitHub Actions dispatch failed for remediation {RemediationId}: status {Status}",
                remediationId, response.StatusCode);
            return null;
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitHub Actions dispatch failed for remediation {RemediationId}", remediationId);
            return null;
        }
    }

    public async Task<RemediationRunState> GetStateAsync(string runnerJobId, DateTime startedAfter,
        CancellationToken cancellationToken)
    {
        try
        {
            string created = Uri.EscapeDataString(
                $">={startedAfter.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ", CultureInfo.InvariantCulture)}");

            for (int page = 1; page <= MaxRunLookupPages; page++)
            {
                using HttpRequestMessage request = BuildRequest(HttpMethod.Get,
                    $"{WorkflowUrl()}/runs?event=workflow_dispatch&created={created}&per_page={RunLookupPageSize}&page={page}");

                using HttpResponseMessage response = await httpClientFactory
                    .CreateClient(HttpClientNames.RemediationRunner)
                    .SendAsync(request, cancellationToken);

                if (response.StatusCode != HttpStatusCode.OK) return RemediationRunState.Unknown;

                JsonElement payload = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken);

                if (!payload.TryGetProperty("workflow_runs", out JsonElement runs)) return RemediationRunState.Unknown;

                JsonElement? run = runs.EnumerateArray()
                    .Where(item => item.StringProperty("display_title") == $"{RunNamePrefix}{runnerJobId}")
                    .Select(item => (JsonElement?)item)
                    .FirstOrDefault();

                if (run is JsonElement found) return StateOf(found);

                if (runs.GetArrayLength() < RunLookupPageSize) break;
            }

            return RemediationRunState.Pending;
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitHub Actions run lookup failed for dispatch {DispatchId}", runnerJobId);
            return RemediationRunState.Unknown;
        }
    }

    private static RemediationRunState StateOf(JsonElement run)
    {
        string? status = run.StringProperty("status");

        if (status == "in_progress") return RemediationRunState.Running;
        if (status != "completed") return RemediationRunState.Pending;

        string? conclusion = run.StringProperty("conclusion");

        return conclusion == "success" ? RemediationRunState.Succeeded : RemediationRunState.Failed;
    }

    private async Task<bool> IsWorkflowRepositoryPrivateAsync(CancellationToken cancellationToken)
    {
        using HttpRequestMessage request = BuildRequest(HttpMethod.Get, RepositoryUrl());

        using HttpResponseMessage response = await httpClientFactory
            .CreateClient(HttpClientNames.RemediationRunner)
            .SendAsync(request, cancellationToken);

        if (response.StatusCode != HttpStatusCode.OK) return false;

        JsonElement repository = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken);

        return repository.TryGetProperty("private", out JsonElement isPrivate)
            && isPrivate.ValueKind == JsonValueKind.True;
    }

    private string RepositoryUrl() => $"{GitHubApiBaseUrl}/repos/{settings.Value.WorkflowRepository}";

    private string WorkflowUrl() =>
        $"{RepositoryUrl()}/actions/workflows/{Uri.EscapeDataString(settings.Value.WorkflowFile)}";

    private HttpRequestMessage BuildRequest(HttpMethod method, string url)
    {
        HttpRequestMessage request = new HttpRequestMessage(method, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", settings.Value.GitHubToken);
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue(GitHubJsonMediaType));
        return request;
    }
}
