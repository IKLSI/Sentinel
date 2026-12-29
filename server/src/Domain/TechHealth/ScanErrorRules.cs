using Sentinel.Domain.Constants;

namespace Sentinel.Domain.TechHealth;

public static class ScanErrorRules
{
    public static readonly IReadOnlyList<string> TransientCodes =
    [
        ErrorCodes.ScanFailed,
        ErrorCodes.ScanNoAccessibleFiles,
        ErrorCodes.ScanInventoryUnreadableFile,
        ErrorCodes.ScanVulnerabilityDataIncomplete,
    ];

    private static readonly HashSet<string> InventoryGapCodes =
    [
        ErrorCodes.ScanInventoryIncomplete,
        ErrorCodes.ScanInventoryTruncated,
        ErrorCodes.ScanInventoryManifestCap,
        ErrorCodes.ScanInventoryUnreadableFile,
        ErrorCodes.ScanInventoryMalformedFile,
    ];

    public static bool IsInventoryGap(string? errorCode) =>
        errorCode != null && InventoryGapCodes.Contains(errorCode);
}
