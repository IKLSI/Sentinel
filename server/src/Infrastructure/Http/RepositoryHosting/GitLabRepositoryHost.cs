using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Git;
using Sentinel.Domain.Parsing;
using static Sentinel.Infrastructure.Http.RepositoryHosting.RepositoryHostHttp;

namespace Sentinel.Infrastructure.Http.RepositoryHosting;

internal sealed class GitLabRepositoryHost(
    IHttpClientFactory httpClientFactory,
    RepositoryHostHttp http,
    ILogger logger)
{
    private const int TreePageSize = 100;
    private const int TreePageLimit = 500;
    private const int MaxConcurrentTreeRequests = 4;
    private const long MaxTreePageBytes = 2 * 1024 * 1024;
    private const long MaxTreeBytes = 32 * 1024 * 1024;
    private static readonly TimeSpan MaxTreePageDuration = TimeSpan.FromSeconds(30);

    public Task<RepositoryListing> ListUserRepositoriesAsync(string token, GitLabInstance gitLab,
        CancellationToken cancellationToken) =>
        http.ListRepositoriesAsync(CreateClient(),
            page => BuildRequest(
                $"{gitLab.ApiBaseUrl}/projects?membership=true&per_page={RepositoryPageSize}&page={page}", token),
            "http_url_to_repo", "GitLab", cancellationToken);

    public async Task<(string Id, string Login)?> GetAccountAsync(string token, GitLabInstance gitLab,
        CancellationToken cancellationToken)
    {
        using HttpRequestMessage request = BuildRequest($"{gitLab.ApiBaseUrl}/user", token);
        try
        {
            return await ReadAccountAsync(CreateClient(), request, "username", cancellationToken);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "Failed to fetch GitLab identity from {Host}", gitLab.Host);
            return null;
        }
    }

    public async Task<string?> GetHeadCommitAsync(string owner, string repo, RepositoryAccess access,
        string? branch, CancellationToken cancellationToken)
    {
        try
        {
            using HttpRequestMessage request = BuildRequest(
                $"{ProjectApiUrl(access, owner, repo)}/repository/commits?per_page=1{BranchFilter(branch)}",
                access.Token);
            (HttpStatusCode status, List<JsonElement>? commits) =
                await TryGetJsonAsync<List<JsonElement>>(CreateClient(), request, cancellationToken);
            if (!IsSuccess(status) || commits == null || commits.Count == 0) return null;

            return commits[0].StringProperty("id");
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitLab head commit lookup failed for {Owner}/{Repo}", owner, repo);
            return null;
        }
    }

    public async Task<RepositoryBranchListing?> ListBranchesAsync(string owner, string repo,
        RepositoryAccess access, CancellationToken cancellationToken)
    {
        string projectApiUrl = ProjectApiUrl(access, owner, repo);

        try
        {
            if (await CollectBranchPagesAsync(CreateClient(),
                    page => BuildRequest(
                        $"{projectApiUrl}/repository/branches?per_page={RepositoryPageSize}&page={page}",
                        access.Token),
                    cancellationToken) is not { } pages)
                return null;

            List<string> branches = [];
            string? defaultBranch = null;

            foreach (JsonElement item in pages.Items)
            {
                if (item.StringProperty("name") is not { } name) continue;

                branches.Add(name);
                if (item.BoolProperty("default") == true) defaultBranch = name;
            }

            return new RepositoryBranchListing(defaultBranch, branches, pages.Truncated);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitLab branch listing failed for {Owner}/{Repo}", owner, repo);
            return null;
        }
    }

    public async Task<List<string>?> ListTagsAsync(string owner, string repo, RepositoryAccess access,
        CancellationToken cancellationToken)
    {
        try
        {
            using HttpRequestMessage request = BuildRequest(
                $"{ProjectApiUrl(access, owner, repo)}/repository/tags?per_page={RepositoryPageSize}",
                access.Token);
            (HttpStatusCode status, List<JsonElement>? tags) =
                await TryGetJsonAsync<List<JsonElement>>(CreateClient(), request, cancellationToken);
            if (!IsSuccess(status)) return null;

            return (tags ?? []).Select(tag => tag.StringProperty("name")).OfType<string>().ToList();
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitLab tag listing failed for {Owner}/{Repo}", owner, repo);
            return null;
        }
    }

    public async Task<RepositoryComparison?> CompareAsync(string owner, string repo, RepositoryAccess access,
        string baseReference, string headReference, CancellationToken cancellationToken)
    {
        try
        {
            using HttpRequestMessage request = BuildRequest(
                $"{ProjectApiUrl(access, owner, repo)}/repository/compare?from={Uri.EscapeDataString(baseReference)}&to={Uri.EscapeDataString(headReference)}",
                access.Token);
            (HttpStatusCode status, JsonElement comparison) =
                await TryGetJsonAsync<JsonElement>(CreateClient(), request, cancellationToken);
            if (!IsSuccess(status)) return null;

            List<RepositoryCommit> commits = comparison.TryGetProperty("commits", out JsonElement commitItems)
                ? commitItems.EnumerateArray().Select(ReadCommit).ToList()
                : [];
            List<RepositoryChangedFile> files = comparison.TryGetProperty("diffs", out JsonElement diffItems)
                ? diffItems.EnumerateArray().Select(ReadChangedFile).OfType<RepositoryChangedFile>().ToList()
                : [];

            return new RepositoryComparison(commits, files, false);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitLab comparison failed for {Owner}/{Repo}", owner, repo);
            return null;
        }
    }

    private static RepositoryCommit ReadCommit(JsonElement item) => new(
        item.StringProperty("message") ?? item.StringProperty("title") ?? "",
        ParseDate(item.StringProperty("committed_date")));

    private static RepositoryChangedFile? ReadChangedFile(JsonElement item)
    {
        string? path = item.StringProperty("new_path") ?? item.StringProperty("old_path");
        if (string.IsNullOrEmpty(path)) return null;

        RepositoryFileChange change = item.BoolProperty("new_file") == true ? RepositoryFileChange.Added
            : item.BoolProperty("deleted_file") == true ? RepositoryFileChange.Removed
            : item.BoolProperty("renamed_file") == true ? RepositoryFileChange.Renamed
            : RepositoryFileChange.Modified;

        return new RepositoryChangedFile(path, change);
    }

    public async Task<RepositoryFileListing> ListFilesAsync(string owner, string repo, string reference,
        RepositoryAccess access, CancellationToken cancellationToken)
    {
        TreeSource source = new TreeSource(CreateClient(), ProjectApiUrl(access, owner, repo), reference, access.Token);

        TreePage? firstPage = await FetchTreePageAsync(source, 1, cancellationToken);
        if (firstPage == null) return new RepositoryFileListing([], false);

        List<(string Name, string Url, string Path)> files = [.. firstPage.Files];
        bool truncated = false;

        if (firstPage.IsFull)
        {
            truncated = firstPage.TotalPages is int totalPages
                ? await AppendKnownTreePagesAsync(source, totalPages, files, cancellationToken)
                : await AppendSequentialTreePagesAsync(source, files, cancellationToken);
        }

        if (truncated)
        {
            logger.LogWarning("GitLab tree for {Owner}/{Repo} truncated after {FileCount} files: some manifests are not analyzed",
                owner, repo, files.Count);
        }

        return new RepositoryFileListing(files, truncated);
    }

    public async Task<string?> FetchTextAsync(string url, RepositoryAccess access, CancellationToken cancellationToken)
    {
        using HttpRequestMessage request = BuildRequest(url, access.Token);
        return await http.DownloadTextAsync(CreateClient(), request, url, cancellationToken);
    }

    public async Task<string?> FindMergeRequestUrlAsync(string owner, string repo, RepositoryAccess access,
        string sourceBranch, CancellationToken cancellationToken)
    {
        string projectApiUrl = ProjectApiUrl(access, owner, repo);

        try
        {
            HttpClient client = CreateClient();
            using HttpRequestMessage request = BuildRequest(
                $"{projectApiUrl}/merge_requests?state=opened&source_branch={Uri.EscapeDataString(sourceBranch)}",
                access.Token);
            (_, List<JsonElement>? mergeRequests) =
                await TryGetJsonAsync<List<JsonElement>>(client, request, cancellationToken);

            return mergeRequests is [var mergeRequest, ..] ? mergeRequest.StringProperty("web_url") : null;
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "GitLab merge request lookup failed for {Owner}/{Repo}", owner, repo);
            return null;
        }
    }

    private static async Task<bool> AppendKnownTreePagesAsync(TreeSource source, int totalPages,
        List<(string Name, string Url, string Path)> files, CancellationToken cancellationToken)
    {
        int lastPage = Math.Min(totalPages, TreePageLimit);
        TreePage?[] fetched = new TreePage?[Math.Max(0, lastPage - 1)];

        await Parallel.ForEachAsync(Enumerable.Range(2, fetched.Length),
            new ParallelOptions
            {
                MaxDegreeOfParallelism = MaxConcurrentTreeRequests,
                CancellationToken = cancellationToken
            },
            async (page, token) => fetched[page - 2] = await FetchTreePageAsync(source, page, token));

        foreach (TreePage? page in fetched)
        {
            if (page == null) return true;
            files.AddRange(page.Files);
        }

        return totalPages > TreePageLimit;
    }

    private static async Task<bool> AppendSequentialTreePagesAsync(TreeSource source,
        List<(string Name, string Url, string Path)> files, CancellationToken cancellationToken)
    {
        for (int page = 2; page <= TreePageLimit; page++)
        {
            TreePage? fetched = await FetchTreePageAsync(source, page, cancellationToken);
            if (fetched == null) return true;

            files.AddRange(fetched.Files);

            if (!fetched.IsFull) return false;
        }

        return true;
    }

    private static async Task<TreePage?> FetchTreePageAsync(TreeSource source, int page,
        CancellationToken cancellationToken)
    {
        if (source.IsClosed) return null;

        TreePage? fetched = await DownloadTreePageAsync(source, page, cancellationToken);
        if (fetched == null) source.Close();

        return fetched;
    }

    private static async Task<TreePage?> DownloadTreePageAsync(TreeSource source, int page,
        CancellationToken cancellationToken)
    {
        try
        {
            using CancellationTokenSource timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeout.CancelAfter(MaxTreePageDuration);

            using HttpRequestMessage request = BuildRequest(
                $"{source.ProjectApiUrl}/repository/tree?recursive=true&per_page={TreePageSize}&page={page}&ref={Uri.EscapeDataString(source.Reference)}",
                source.Token);
            using HttpResponseMessage response = await source.Client.SendAsync(request,
                HttpCompletionOption.ResponseHeadersRead, timeout.Token);
            if (!response.IsSuccessStatusCode) return null;

            await using Stream stream = await response.Content.ReadAsStreamAsync(timeout.Token);
            using MemoryStream body = new MemoryStream();
            if (!await CopyWithinLimitAsync(stream, body, MaxTreePageBytes, timeout.Token)) return null;
            if (!source.TryReserve(body.Length)) return null;

            body.Position = 0;
            List<TreeItem>? items = await JsonSerializer.DeserializeAsync<List<TreeItem>>(body,
                JsonSerializerOptions.Web, timeout.Token);
            if (items == null || items.Count > TreePageSize) return null;

            int? totalPages = response.Headers.TryGetValues("X-Total-Pages", out IEnumerable<string>? values)
                && int.TryParse(values.FirstOrDefault(), out int parsed)
                    ? parsed
                    : null;

            return new TreePage(ReadFiles(items, source), items.Count == TreePageSize, totalPages);
        }
        catch (Exception) when (!cancellationToken.IsCancellationRequested)
        {
            return null;
        }
    }

    private static List<(string Name, string Url, string Path)> ReadFiles(List<TreeItem> items, TreeSource source)
    {
        List<(string Name, string Url, string Path)> files = [];

        foreach (TreeItem item in items)
        {
            string name = item.Name ?? "";
            string path = item.Path ?? name;

            if (item.Type != "blob" || IsInSkippedDirectory(path)) continue;

            files.Add((name, RawFileUrl(source.ProjectApiUrl, source.Reference, path), path));
        }

        return files;
    }

    private static HttpRequestMessage BuildRequest(string url, string? token)
    {
        HttpRequestMessage request = new HttpRequestMessage(HttpMethod.Get, url);
        if (!string.IsNullOrEmpty(token)) request.Headers.Add("PRIVATE-TOKEN", token);
        return request;
    }

    public static string FileUrl(RepositoryAccess access, string owner, string repo, string reference, string path) =>
        RawFileUrl(ProjectApiUrl(access, owner, repo), reference, path);

    private static string RawFileUrl(string projectApiUrl, string reference, string path) =>
        $"{projectApiUrl}/repository/files/{Uri.EscapeDataString(path)}/raw?ref={Uri.EscapeDataString(reference)}";

    private static string ProjectApiUrl(RepositoryAccess access, string owner, string repo) =>
        $"{access.GitLab.ApiBaseUrl}/projects/{Uri.EscapeDataString($"{owner}/{repo}")}";

    private static string BranchFilter(string? branch) =>
        string.IsNullOrWhiteSpace(branch) ? string.Empty : $"&ref_name={Uri.EscapeDataString(branch)}";

    private HttpClient CreateClient() => httpClientFactory.CreateClient(HttpClientNames.GitLab);

    private sealed record TreeItem(string? Name, string? Type, string? Path);

    private sealed record TreePage(List<(string Name, string Url, string Path)> Files, bool IsFull, int? TotalPages);

    private sealed class TreeSource(HttpClient client, string projectApiUrl, string reference, string? token)
    {
        private long _downloadedBytes;
        private volatile bool _closed;

        public HttpClient Client { get; } = client;
        public string ProjectApiUrl { get; } = projectApiUrl;
        public string Reference { get; } = reference;
        public string? Token { get; } = token;
        public bool IsClosed => _closed;

        public bool TryReserve(long bytes) => Interlocked.Add(ref _downloadedBytes, bytes) <= MaxTreeBytes;

        public void Close() => _closed = true;
    }
}
