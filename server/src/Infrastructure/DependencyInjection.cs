using System.Net;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Npgsql;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Repositories;
using Sentinel.Infrastructure.Data;
using Sentinel.Infrastructure.Email;
using Sentinel.Infrastructure.Hosting;
using Sentinel.Infrastructure.Http;
using Sentinel.Infrastructure.Jobs;
using Sentinel.Infrastructure.Localization;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Infrastructure.Security;
using Sentinel.Infrastructure.Storage;

namespace Sentinel.Infrastructure;

public static class DependencyInjection
{
    private const int TransactionPoolingPort = 6543;
    private const string HttpRetryPipelineName = "retry";
    private const long MaxBufferedResponseBytes = 16 * 1024 * 1024;

    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDatabase(configuration);
        services.AddRepositories();
        services.AddHttpClients();

        services.AddSingleton<ISystemScope, SystemScope>();
        services.AddSingleton<ILocalizer, JsonLocalizer>();
        services.AddSingleton<ILocaleCatalogSource, JsonLocaleCatalogSource>();
        services.AddScoped<IRepositoryHostClient, RepositoryHostClient>();
        services.AddScoped<IDependencyRegistryClient, DependencyRegistryClient>();
        services.AddScoped<IVulnerabilityFeedClient, OsvVulnerabilityFeedClient>();
        services.AddScoped<IRuntimeLifecycleClient, EndOfLifeRuntimeLifecycleClient>();
        services.AddScoped<IExploitIntelligenceClient, ExploitIntelligenceClient>();
        services.AddScoped<IRemediationRunner, GitHubActionsRemediationRunner>();
        services.AddScoped<ITeamsNotifier, TeamsNotifier>();
        services.AddScoped<IJobScheduler, HangfireJobScheduler>();
        services.AddSingleton<IRecurringJobMonitor, HangfireRecurringJobMonitor>();
        services.AddSingleton<IScopedServiceRunner, ScopedServiceRunner>();
        services.AddSingleton<IEmailService, EmailService>();
        services.AddSingleton<IAttachmentStorage, InlineAttachmentStorage>();
        services.AddScoped<DataSeeder>();

        return services;
    }

    private static void AddDatabase(this IServiceCollection services, IConfiguration configuration)
    {
        string connectionString = RequiredDefaultConnectionString(configuration);

        services.AddScoped<TenantSessionState>();
        services.AddScoped<TenantCommandInterceptor>();
        services.AddScoped<TenantConnectionInterceptor>();
        services.AddScoped<TenantTransactionInterceptor>();

        DatabaseSettings database = configuration.GetSection(ConfigurationKeys.Sections.Database).Get<DatabaseSettings>() ?? new DatabaseSettings();

        NpgsqlConnectionStringBuilder dbBuilder = new NpgsqlConnectionStringBuilder(connectionString)
        {
            MaxPoolSize = database.MaxPoolSize,
            MinPoolSize = database.MinPoolSize,
            KeepAlive = database.KeepAliveSeconds
        };

        EnsureSessionScopedConnection(dbBuilder);

        services.AddDbContext<SentinelContext>((sp, options) =>
        {
            options.UseNpgsql(dbBuilder.ToString(), npgsqlOptions =>
            {
                npgsqlOptions.EnableRetryOnFailure(database.RetryCount, TimeSpan.FromSeconds(5), null);
                npgsqlOptions.CommandTimeout(database.CommandTimeoutSeconds);
            });
            options.AddInterceptors(
                sp.GetRequiredService<TenantCommandInterceptor>(),
                sp.GetRequiredService<TenantConnectionInterceptor>(),
                sp.GetRequiredService<TenantTransactionInterceptor>());
        });
    }

    private static string RequiredDefaultConnectionString(IConfiguration configuration) =>
        configuration.GetConnectionString(ConfigurationKeys.DefaultConnectionString)
        ?? throw new InvalidOperationException("The DefaultConnection connection string is missing");

    private static void EnsureSessionScopedConnection(NpgsqlConnectionStringBuilder builder)
    {
        if (builder.Port != TransactionPoolingPort) return;

        throw new InvalidOperationException(
            $"The connection string targets port {TransactionPoolingPort}, reserved for transaction pooling mode. " +
            "Multi-tenant isolation relies on set_config('app.current_org', …) applied to the session: " +
            "in transaction mode, the physical connection changes between two transactions without the application being notified, " +
            "and a query may run under another customer's organization. Use port 5432 (session mode)");
    }

    private static void AddRepositories(this IServiceCollection services)
    {
        services.AddScoped<IUnitOfWorkManager, UnitOfWorkManager>();
        services.AddScoped<IDatabaseConnectionHolder, DatabaseConnectionHolder>();
        services.AddSingleton<IPasswordHasher, BCryptPasswordHasher>();

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IUserSessionRepository, UserSessionRepository>();
        services.AddScoped<IOrganizationRepository, OrganizationRepository>();
        services.AddScoped<IPasswordResetTokenRepository, PasswordResetTokenRepository>();
        services.AddScoped<IEmailVerificationTokenRepository, EmailVerificationTokenRepository>();
        services.AddScoped<IUserInvitationRepository, UserInvitationRepository>();
        services.AddScoped<ITicketRepository, TicketRepository>();
        services.AddScoped<ITicketCommentRepository, TicketCommentRepository>();
        services.AddScoped<ITicketAttachmentRepository, TicketAttachmentRepository>();
        services.AddScoped<ITicketHistoryRepository, TicketHistoryRepository>();
        services.AddScoped<IProjectRepository, ProjectRepository>();
        services.AddScoped<IApiKeyRepository, ApiKeyRepository>();
        services.AddScoped<IAuditLogRepository, AuditLogRepository>();
        services.AddScoped<IDependencyRepository, DependencyRepository>();
        services.AddScoped<IVulnerabilityRepository, VulnerabilityRepository>();
        services.AddScoped<IRuntimeRepository, RuntimeRepository>();
        services.AddScoped<IDashboardRepository, DashboardRepository>();
        services.AddScoped<IProjectHealthSnapshotRepository, ProjectHealthSnapshotRepository>();
        services.AddScoped<IVulnerabilityResolutionRepository, VulnerabilityResolutionRepository>();
        services.AddScoped<IDataRetentionRepository, DataRetentionRepository>();
        services.AddScoped<IVulnerabilitySuppressionRepository, VulnerabilitySuppressionRepository>();
        services.AddScoped<IVulnerabilityRemediationRepository, VulnerabilityRemediationRepository>();
    }

    private static void AddHttpClients(this IServiceCollection services)
    {
        services.AddSingleton<HostConcurrencyLimiter>();
        services.AddSingleton<InFlightRequestCoalescer>();
        services.AddTransient<HostConcurrencyHandler>();

        services.AddResilientHttpClient(HttpClientNames.Osv, 90, client =>
        {
            client.BaseAddress = new Uri("https://api.osv.dev");
            client.DefaultRequestHeaders.Add("Accept", "application/json");
        });

        services.AddResilientHttpClient(HttpClientNames.Registry, 90, client =>
            client.DefaultRequestHeaders.Add("User-Agent", "Sentinel-Scanner/1.0"));

        services.AddResilientHttpClient(HttpClientNames.GitHub, 90, client =>
            client.DefaultRequestHeaders.Add("User-Agent", "Sentinel-Scanner/1.0"));

        services.AddResilientHttpClient(HttpClientNames.GitLab, 90, client =>
            client.DefaultRequestHeaders.Add("User-Agent", "Sentinel-Scanner/1.0"), publicNetworkOnly: true);

        services.AddResilientHttpClient(HttpClientNames.EolDate, 45, client =>
            client.DefaultRequestHeaders.Add("Accept", "application/json"));

        services.AddResilientHttpClient(HttpClientNames.Epss, 45, client =>
        {
            client.BaseAddress = new Uri("https://api.first.org");
            client.DefaultRequestHeaders.Add("Accept", "application/json");
        });

        services.AddResilientHttpClient(HttpClientNames.Kev, 60, client =>
            client.DefaultRequestHeaders.Add("Accept", "application/json"));

        services.AddResilientHttpClient(HttpClientNames.Teams, 20, client =>
            client.DefaultRequestHeaders.Add("User-Agent", "Sentinel-Notifier/1.0"), publicNetworkOnly: true);

        services.AddHttpClient(HttpClientNames.RemediationRunner, client =>
        {
            client.DefaultRequestHeaders.Add("User-Agent", "Sentinel-Remediation/1.0");
            client.Timeout = TimeSpan.FromSeconds(30);
        });
    }

    private static IServiceCollection AddResilientHttpClient(
        this IServiceCollection services,
        string name,
        int timeoutSeconds,
        Action<HttpClient> configure,
        bool publicNetworkOnly = false)
    {
        IHttpClientBuilder httpClient = services.AddHttpClient(name, client =>
        {
            configure(client);
            client.Timeout = TimeSpan.FromSeconds(timeoutSeconds);
            client.MaxResponseContentBufferSize = MaxBufferedResponseBytes;
        })
        .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
        {
            AutomaticDecompression = DecompressionMethods.All,
            PooledConnectionLifetime = TimeSpan.FromMinutes(5),
            AllowAutoRedirect = !publicNetworkOnly,
            ConnectCallback = publicNetworkOnly ? PublicNetworkConnector.ConnectAsync : null
        })
        .SetHandlerLifetime(Timeout.InfiniteTimeSpan);

        httpClient.AddResilienceHandler(HttpRetryPipelineName, (pipeline, context) => HttpRetryPolicy.Configure(pipeline,
            context.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger(typeof(HttpRetryPolicy))));
        httpClient.AddHttpMessageHandler<HostConcurrencyHandler>();

        return services;
    }
}
