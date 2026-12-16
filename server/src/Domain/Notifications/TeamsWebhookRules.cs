namespace Sentinel.Domain.Notifications;

public static class TeamsWebhookRules
{
    public const int MaxLength = 2048;

    private static readonly string[] AllowedHostSuffixes =
    [
        ".logic.azure.com",
        ".webhook.office.com",
        ".powerplatform.com"
    ];

    public static bool IsValid(string? url)
    {
        if (string.IsNullOrWhiteSpace(url) || url.Length > MaxLength) return false;

        if (!Uri.TryCreate(url.Trim(), UriKind.Absolute, out Uri? uri)) return false;

        return uri.Scheme == Uri.UriSchemeHttps
            && uri.IsDefaultPort
            && string.IsNullOrEmpty(uri.UserInfo)
            && AllowedHostSuffixes.Any(suffix => uri.Host.EndsWith(suffix, StringComparison.OrdinalIgnoreCase));
    }
}
