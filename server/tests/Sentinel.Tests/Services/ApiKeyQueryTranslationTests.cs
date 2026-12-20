using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.ApiKeys.GetAll;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;
using Sentinel.Infrastructure.Repositories;

namespace Sentinel.Tests.Services;

public class ApiKeyQueryTranslationTests
{
    private const string UnusedConnectionString =
        "Host=localhost;Database=sentinel_translation_check;Username=none;Password=none";

    private sealed class UnsetTenantContext : ITenantContext
    {
        public Guid? OrganizationId => null;
        public Guid? UserId => null;
        public string? Jti => null;
        public void Reset() { }
    }

    private static SentinelContext CreateNpgsqlContext()
    {
        DbContextOptions<SentinelContext> options = new DbContextOptionsBuilder<SentinelContext>()
            .UseNpgsql(UnusedConnectionString)
            .Options;
        return new SentinelContext(options, new UnsetTenantContext(), new SystemScope());
    }

    private static string SqlFor(ApiKeySortField sortBy)
    {
        using SentinelContext context = CreateNpgsqlContext();

        return ApiKeyRepository
            .ApplySort(context.ApiKeys.AsNoTracking(), sortBy, SortDirection.Asc)
            .Select(ApiKeyDto.FromApiKey)
            .ToQueryString();
    }

    [Theory]
    [InlineData(ApiKeySortField.Created)]
    [InlineData(ApiKeySortField.CreatedBy)]
    public void ListeDesCles_NeSelectionneQueLePrenomEtLeNomDuCreateur(ApiKeySortField sortBy)
    {
        string sql = SqlFor(sortBy);

        sql.Should().NotContain("PasswordHash");
        sql.Should().NotContain("\"Email\"");
        sql.Should().Contain("\"FirstName\"").And.Contain("\"LastName\"");
    }

    [Fact]
    public void TriParCreateur_OrdonneParPrenomPuisNom()
    {
        string sql = SqlFor(ApiKeySortField.CreatedBy);

        string orderBy = sql[sql.IndexOf("ORDER BY", StringComparison.Ordinal)..];

        orderBy.IndexOf("FirstName", StringComparison.Ordinal)
            .Should().BeLessThan(orderBy.IndexOf("LastName", StringComparison.Ordinal));
    }
}
