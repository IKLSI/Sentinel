using System.Reflection;
using Microsoft.Extensions.DependencyInjection;
using Sentinel.Application.Remediation;
using Sentinel.Application.ApiKeys;
using Sentinel.Application.Audit;
using Sentinel.Application.Auth;
using Sentinel.Application.Auth.AccountState;
using Sentinel.Application.Auth.Login;
using Sentinel.Application.Compliance;
using Sentinel.Application.Dashboard;
using Sentinel.Application.Dashboard.GetStats;
using Sentinel.Application.Deployments;
using Sentinel.Application.Deployments.Compare;
using Sentinel.Application.Exports;
using Sentinel.Application.Jobs;
using Sentinel.Application.Projects;
using Sentinel.Application.PublicScan.Scan;
using Sentinel.Application.Sbom;
using Sentinel.Application.Scanning;
using Sentinel.Application.Security;
using Sentinel.Application.Suppressions;
using Sentinel.Application.TechHealth.Scan;
using Sentinel.Application.Tickets;
using Sentinel.Application.Users;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddSingleton<AuditLogQueue>();
        services.AddScoped<IAuditLogService, AuditLogService>();
        services.AddScoped<AuditLogBatchWriter>();
        services.AddHostedService<AuditLogBackgroundWriter>();
        services.AddScoped<TokenService>();
        services.AddScoped<SessionTokenIssuer>();
        services.AddScoped<ExistingAccountNotifier>();
        services.AddSingleton<LoginAttemptTracker>();
        services.AddScoped<TokenProtector>();
        services.AddScoped<QueuedTokenProtector>();
        services.AddScoped<ExportService>();
        services.AddSingleton<DashboardCache>();
        services.AddScoped<ApiKeyPrincipalCache>();
        services.AddScoped<UserSessionCache>();
        services.AddScoped<TicketLinkChecker>();
        services.AddScoped<TicketCreator>();
        services.AddScoped<TicketDetailLoader>();
        services.AddScoped<LastAdminGuard>();
        services.AddScoped<AccountSessionValidator>();
        services.AddScoped<ManifestParserService>();
        services.AddScoped<RepositoryScannerService>();
        services.AddScoped<RegistryMetadataApplier>();
        services.AddScoped<VulnerabilityScanService>();
        services.AddScoped<RuntimeEolScanService>();
        services.AddScoped<ExploitSignalEnricher>();
        services.AddScoped<VulnerabilityAlertService>();
        services.AddScoped<FindingTicketSyncService>();
        services.AddScoped<CriticalVulnerabilityTicketService>();
        services.AddScoped<ProjectInventoryWriter>();
        services.AddScoped<ProjectHealthHistoryWriter>();
        services.AddScoped<ProjectInventoryAcquirer>();
        services.AddScoped<ProjectFindingsRefresher>();
        services.AddScoped<ScanFollowUpService>();
        services.AddScoped<ProjectScanService>();
        services.AddScoped<DueProjectScanService>();
        services.AddSingleton<ProjectScanGate>();
        services.AddSingleton<ScanProgressTracker>();
        services.AddSingleton<PublicScanThrottle>();
        services.AddScoped<SbomService>();
        services.AddScoped<ComplianceReportService>();
        services.AddScoped<ProjectHealthRecalculator>();
        services.AddScoped<ProjectDetailContextLoader>();
        services.AddScoped<RemediationAvailability>();
        services.AddScoped<RemediationTargetLoader>();
        services.AddScoped<ProjectNextActionLoader>();
        services.AddScoped<ReleaseRepositoryLoader>();
        services.AddScoped<ReleaseSnapshotReader>();
        services.AddScoped<ReleaseVulnerabilityAssessor>();

        services.AddTransient<TechHealthScanJob>();
        services.AddTransient<DataRetentionJob>();
        services.AddTransient<SuppressionExpiryJob>();
        services.AddTransient<SendInvitationEmailJob>();
        services.AddTransient<PasswordResetRequestJob>();
        services.AddTransient<SendPasswordResetEmailJob>();
        services.AddTransient<SendEmailVerificationJob>();
        services.AddTransient<SendAccountSuspendedEmailJob>();
        services.AddTransient<RemediationRunJob>();
        services.AddTransient<SendTeamsAlertJob>();
        services.AddScoped<TeamsAlertMessageBuilder>();

        services.RegisterServicesAndValidators(typeof(DependencyInjection).Assembly);

        return services;
    }

    private static void RegisterServicesAndValidators(this IServiceCollection services, Assembly assembly)
    {
        IEnumerable<Type> useCaseTypes = assembly
            .GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false }
                && (typeof(IService).IsAssignableFrom(type) || typeof(IValidator).IsAssignableFrom(type)));

        foreach (Type useCaseType in useCaseTypes)
        {
            services.AddScoped(useCaseType);
        }
    }
}
