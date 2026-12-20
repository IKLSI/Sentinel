using System.Linq.Expressions;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.ApiKeys.GetAll;

public class ApiKeyDto
{
    public static readonly Expression<Func<ApiKey, ApiKeyDto>> FromApiKey = apiKey => new ApiKeyDto
    {
        Id = apiKey.Id,
        Name = apiKey.Name,
        Prefix = apiKey.Prefix,
        ExpiresAt = apiKey.ExpiresAt,
        LastUsedAt = apiKey.LastUsedAt,
        CreatedAt = apiKey.CreatedAt,
        CreatedByName = PersonName.Format(apiKey.CreatedBy.FirstName, apiKey.CreatedBy.LastName) ?? string.Empty
    };

    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Prefix { get; set; } = string.Empty;
    public DateTime? ExpiresAt { get; set; }
    public DateTime? LastUsedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
}
