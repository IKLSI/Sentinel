namespace Sentinel.Application.Common;

public static class EnumValue
{
    public static bool TryParse<TEnum>(string? value, out TEnum parsed) where TEnum : struct, Enum =>
        Enum.TryParse(value, true, out parsed) && Enum.IsDefined(parsed);

    public static TEnum? ParseOrNull<TEnum>(string? value) where TEnum : struct, Enum =>
        TryParse(value, out TEnum parsed) ? parsed : null;
}
