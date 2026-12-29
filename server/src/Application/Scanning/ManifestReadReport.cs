using System.Collections.Concurrent;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Scanning;

public sealed class ManifestReadReport(string? rootPath, bool listingTruncated)
{
    private readonly ConcurrentDictionary<string, byte> _read = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, byte> _unreachable = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, byte> _malformed = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, byte> _skipped = new(StringComparer.Ordinal);

    public bool ListingTruncated => listingTruncated;

    public IReadOnlyCollection<string> Unreachable => [.. _unreachable.Keys];

    public IReadOnlyCollection<string> Malformed => [.. _malformed.Keys];

    public void MarkRead(string path) => _read.TryAdd(path, 0);

    public void MarkUnreachable(string path) => _unreachable.TryAdd(path, 0);

    public void MarkMalformed(string path) => _malformed.TryAdd(path, 0);

    public void MarkSkipped(string path) => _skipped.TryAdd(path, 0);

    public bool HasUnread =>
        listingTruncated || !_unreachable.IsEmpty || !_malformed.IsEmpty || !_skipped.IsEmpty;

    public bool LeftUnread(string? path)
    {
        if (string.IsNullOrEmpty(path) || _read.ContainsKey(path)) return false;

        return _unreachable.ContainsKey(path)
            || _malformed.ContainsKey(path)
            || _skipped.ContainsKey(path)
            || (listingTruncated && RepositoryScanPaths.IsInScope(path, rootPath));
    }
}
