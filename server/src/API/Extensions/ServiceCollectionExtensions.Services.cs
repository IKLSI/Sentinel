using Sentinel.API.HealthChecks;
using Sentinel.API.Services;
using Sentinel.Domain.Abstractions;

namespace Sentinel.API.Extensions;

public static partial class ServiceCollectionExtensions
{
    public static IServiceCollection AddTenantContext(this IServiceCollection services)
    {
        services.AddHttpContextAccessor();
        services.AddScoped<ITenantContext, TenantContext>();
        services.AddScoped<IClientAddressProvider, ClientAddressProvider>();
        services.AddScoped<ICurrentSessionProvider, CurrentSessionProvider>();
        services.AddSingleton<IContentPathProvider, ContentPathProvider>();
        services.AddScoped<IRefreshTokenStore, RefreshTokenCookie>();

        return services;
    }

    public static IServiceCollection AddHealthCheckServices(this IServiceCollection services)
    {
        services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database");

        return services;
    }
}
