using System.Text.Json;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;

namespace Sentinel.Application.Scanning;

public static class ScanFailureCauses
{
    public static string Of(Exception exception)
    {
        for (Exception? current = exception; current != null; current = current.InnerException)
        {
            string? cause = current switch
            {
                TimeoutException or TaskCanceledException => ErrorCodes.ScanFailureTimeout,
                HttpRequestException => ErrorCodes.ScanFailureNetwork,
                PersistenceException => ErrorCodes.ScanFailureStorage,
                JsonException or FormatException => ErrorCodes.ScanFailureUnreadableData,
                _ => null,
            };

            if (cause != null) return cause;
        }

        return ErrorCodes.ScanFailureInternal;
    }
}
