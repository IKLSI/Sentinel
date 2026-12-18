namespace Sentinel.Application.Settings.GetIntegrations;

public static class TokenHint
{
    private const int VisibleLength = 4;
    private const int MinimumLengthToReveal = VisibleLength * 3;

    public static string? Of(string? token) =>
        token is { Length: >= MinimumLengthToReveal } ? token[^VisibleLength..] : null;
}
