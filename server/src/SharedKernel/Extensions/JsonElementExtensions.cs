using System.Text.Json;

namespace Sentinel.SharedKernel.Extensions;

public static class JsonElementExtensions
{
    public static string? StringProperty(this JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out JsonElement value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;

    public static bool? BoolProperty(this JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out JsonElement value)
            ? value.ValueKind switch
            {
                JsonValueKind.True => true,
                JsonValueKind.False => false,
                _ => null
            }
            : null;
}
