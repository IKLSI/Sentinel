using System.Text;
using FluentAssertions;
using Microsoft.Extensions.Caching.Memory;
using Sentinel.Application.Common;
using Sentinel.Application.Locales.Get;
using Sentinel.Domain.Abstractions;

namespace Sentinel.Tests.Services;

public class LocaleGetServiceTests
{
    [Fact]
    public async Task ExecuteAsync_RetireLesClesReserveesAuServeur()
    {
        const string catalog =
            "{\"common.save\":\"Enregistrer\",\"emails.subject\":\"Objet\",\"exports.title\":\"Rapport\",\"common.<b>\":\"élevée & <i>\"}";

        Result<VersionedContent> result = await Sut(catalog).ExecuteAsync("fr-FR", CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        Encoding.UTF8.GetString(result.Value!.Content)
            .Should().Be("{\"common.save\":\"Enregistrer\",\"common.\\u003Cb\\u003E\":\"élevée \\u0026 \\u003Ci\\u003E\"}");
    }

    private static LocaleGetService Sut(string catalog) => new(
        new FixedCatalogSource(Encoding.UTF8.GetBytes(catalog)),
        new MemoryCache(new MemoryCacheOptions()),
        new LocaleGetValidator());

    private sealed class FixedCatalogSource(byte[] content) : ILocaleCatalogSource
    {
        public Task<byte[]?> ReadAsync(string culture, CancellationToken cancellationToken) =>
            Task.FromResult<byte[]?>(content);
    }
}
