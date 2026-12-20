using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Unicode;
using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Locales.Get;

public class LocaleGetService(
    ILocaleCatalogSource catalogSource,
    IMemoryCache cache,
    LocaleGetValidator validator) : IService
{
    private const string JsonContentType = "application/json; charset=utf-8";

    private static readonly string[] ServerOnlyKeyPrefixes = ["emails.", "exports."];

    private static readonly JsonSerializerOptions CatalogSerializerOptions = new()
    {
        Encoder = JavaScriptEncoder.Create(UnicodeRanges.All)
    };

    public async Task<Result<VersionedContent>> ExecuteAsync(string culture, CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(culture, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<VersionedContent>.From(validationResult);

        string normalizedCulture = NormalizeCulture(culture);
        string cacheKey = CacheKeys.Locale(normalizedCulture);

        if (cache.TryGetValue(cacheKey, out VersionedContent? cached) && cached is not null)
            return Result<VersionedContent>.Success(cached);

        byte[]? content = await catalogSource.ReadAsync(normalizedCulture, cancellationToken);

        if (content == null)
        {
            return Result<VersionedContent>.NotFound(
                ErrorCodes.LocaleNotFound,
                new Dictionary<string, string> { ["culture"] = culture });
        }

        VersionedContent catalog = VersionedContent.FromBytes(WithoutServerOnlyKeys(content), JsonContentType);

        cache.Set(cacheKey, catalog, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = CacheKeys.LocaleTtl,
            Size = 1
        });

        return Result<VersionedContent>.Success(catalog);
    }

    private static byte[] WithoutServerOnlyKeys(byte[] content)
    {
        Dictionary<string, string> translations =
            JsonSerializer.Deserialize<Dictionary<string, string>>(content) ?? [];

        Dictionary<string, string> clientTranslations = translations
            .Where(entry => !ServerOnlyKeyPrefixes.Any(prefix => entry.Key.StartsWith(prefix, StringComparison.Ordinal)))
            .ToDictionary(entry => entry.Key, entry => entry.Value);

        return JsonSerializer.SerializeToUtf8Bytes(clientTranslations, CatalogSerializerOptions);
    }

    private static string NormalizeCulture(string culture)
    {
        string[] parts = culture.Split('-');

        return parts.Length == 2
            ? $"{parts[0].ToLowerInvariant()}-{parts[1].ToUpperInvariant()}"
            : parts[0].ToLowerInvariant();
    }
}
