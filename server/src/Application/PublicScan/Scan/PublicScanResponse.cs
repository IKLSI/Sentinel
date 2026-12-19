namespace Sentinel.Application.PublicScan.Scan;

public record PublicScanResponse(
    string Grade,
    int Score,
    int DependencyCount,
    int VulnerableDependencyCount,
    int CriticalCount,
    int HighCount,
    int EolRuntimeCount);
