namespace Sentinel.Infrastructure.Repositories;

internal static class SearchPattern
{
    public const string EscapeCharacter = "\\";

    public static string Like(string search)
    {
        string escaped = search
            .Replace("\\", "\\\\")
            .Replace("%", "\\%")
            .Replace("_", "\\_");

        return $"%{escaped}%";
    }
}
