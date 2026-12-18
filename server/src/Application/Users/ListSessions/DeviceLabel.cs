namespace Sentinel.Application.Users.ListSessions;

public static class DeviceLabel
{
    private const string Separator = " · ";

    private static readonly (string Marker, string Name)[] Browsers =
    [
        ("Edg/", "Edge"),
        ("OPR/", "Opera"),
        ("Firefox/", "Firefox"),
        ("FxiOS/", "Firefox"),
        ("CriOS/", "Chrome"),
        ("Chrome/", "Chrome"),
        ("Safari/", "Safari")
    ];

    private static readonly (string Marker, string Name)[] Systems =
    [
        ("Windows", "Windows"),
        ("iPhone", "iOS"),
        ("iPad", "iPadOS"),
        ("Mac OS X", "macOS"),
        ("Android", "Android"),
        ("CrOS", "ChromeOS"),
        ("Linux", "Linux")
    ];

    public static string? From(string? userAgent)
    {
        if (string.IsNullOrWhiteSpace(userAgent)) return null;

        string?[] parts = [Match(userAgent, Browsers), Match(userAgent, Systems)];
        string[] known = parts.OfType<string>().ToArray();

        return known.Length == 0 ? null : string.Join(Separator, known);
    }

    private static string? Match(string userAgent, (string Marker, string Name)[] candidates) =>
        candidates.FirstOrDefault(candidate => userAgent.Contains(candidate.Marker, StringComparison.Ordinal)).Name;
}
