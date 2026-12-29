using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.AspNetCore.DataProtection;
using Npgsql;
using Sentinel.API.Options;
using Sentinel.Domain.Constants;
using Sentinel.Infrastructure.Data;

namespace Sentinel.API.Extensions;

public static partial class ServiceCollectionExtensions
{
    private static string RequiredDefaultConnectionString(IConfiguration configuration) =>
        configuration.GetConnectionString(ConfigurationKeys.DefaultConnectionString)
        ?? throw new InvalidOperationException("The DefaultConnection connection string is missing");

    private const string HangfireApplicationName = "sentinel-hangfire";
    private const int HangfireMaxPoolSize = 8;
    private const int HangfireKeepAliveSeconds = 30;
    private const int HangfireConnectionIdleLifetimeSeconds = 60;
    private const int HangfireSingleScanWorkerCount = 1;
    private const int HangfireSharedScanWorkerCount = 2;
    private const int HangfireGeneralWorkerCount = 1;
    private static readonly TimeSpan HangfireSchedulePollingInterval = TimeSpan.FromMinutes(1);

    public static IServiceCollection AddHangfireServices(this IServiceCollection services, IConfiguration configuration)
    {
        string connectionString = RequiredDefaultConnectionString(configuration);

        DatabaseSettings database = ReadSettings<DatabaseSettings>(configuration, ConfigurationKeys.Sections.Database);

        services.AddHangfire(config =>
        {
            config.UsePostgreSqlStorage(options =>
            {
                NpgsqlConnectionStringBuilder builder = new NpgsqlConnectionStringBuilder(connectionString)
                {
                    ApplicationName = HangfireApplicationName,
                    MaxPoolSize = HangfireMaxPoolSize,
                    CommandTimeout = database.CommandTimeoutSeconds,
                    ConnectionIdleLifetime = HangfireConnectionIdleLifetimeSeconds,
                    KeepAlive = HangfireKeepAliveSeconds,
                    TcpKeepAlive = true
                };
                options.UseNpgsqlConnection(builder.ToString());
            }, new PostgreSqlStorageOptions { PrepareSchemaIfNecessary = false });
        });

        AddHangfireWorkerServer(services, "general", [JobQueues.Emails, JobQueues.Default], HangfireGeneralWorkerCount);
        AddHangfireWorkerServer(services, "scans", [JobQueues.Scans], HangfireSingleScanWorkerCount);
        AddHangfireWorkerServer(services, "scans-shared", [JobQueues.Scans, JobQueues.BulkScans],
            HangfireSharedScanWorkerCount);

        return services;
    }

    private static void AddHangfireWorkerServer(IServiceCollection services, string role, string[] queues,
        int workerCount) =>
        services.AddHangfireServer(options =>
        {
            options.ServerName = $"{Environment.MachineName}:{role}";
            options.Queues = queues;
            options.WorkerCount = workerCount;
            options.SchedulePollingInterval = HangfireSchedulePollingInterval;
        });

    public static IServiceCollection AddDataProtectionPolicy(this IServiceCollection services, IConfiguration configuration)
    {
        DataProtectionSettings settings = ReadSettings<DataProtectionSettings>(configuration, ConfigurationKeys.Sections.DataProtection);

        if (string.IsNullOrWhiteSpace(settings.CertBase64))
            throw new InvalidOperationException(
                "DataProtection:CertBase64 is required: without a certificate, the key ring is stored in clear text in the database, next to the data it encrypts");

        services.AddDataProtection()
            .SetApplicationName("Sentinel")
            .PersistKeysToDbContext<SentinelContext>()
            .ProtectKeysWithCertificate(LoadKeyRingCertificate(settings.CertBase64));

        return services;
    }

    private static X509Certificate2 LoadKeyRingCertificate(string certBase64)
    {
        byte[] pfxBytes;

        try
        {
            pfxBytes = Convert.FromBase64String(certBase64);
        }
        catch (FormatException exception)
        {
            throw new InvalidOperationException(
                "DataProtection:CertBase64 must contain a base64-encoded PKCS#12 certificate", exception);
        }

        X509Certificate2 certificate;

        try
        {
            certificate = X509CertificateLoader.LoadPkcs12(pfxBytes, null, X509KeyStorageFlags.DefaultKeySet);
        }
        catch (CryptographicException exception)
        {
            throw new InvalidOperationException(
                "DataProtection:CertBase64 is not a valid PKCS#12 certificate", exception);
        }

        if (!certificate.HasPrivateKey)
            throw new InvalidOperationException(
                "DataProtection:CertBase64 must contain the certificate private key, otherwise the key ring cannot be decrypted on restart");

        return certificate;
    }
}
