namespace Sentinel.Application.Scanning;

public enum ScanPriority
{
    Bulk,
    Individual
}

public enum ScanQueueing
{
    NewJob,
    Revived,
    AlreadyPending
}

public enum ScanCancellation
{
    Withdrawn,
    Interrupted,
    NotCancellable
}

public sealed class ProjectScanGate
{
    private static readonly TimeSpan QueueExpiry = TimeSpan.FromHours(3);

    private readonly Lock _lock = new();
    private readonly Dictionary<Guid, PendingScan> _queued = new();
    private readonly Dictionary<Guid, PendingScan> _withdrawn = new();
    private readonly Dictionary<Guid, int> _supersededJobs = new();
    private readonly Dictionary<Guid, RunningScan> _running = new();

    public ScanQueueing Queue(Guid projectId, ScanPriority priority)
    {
        lock (_lock)
        {
            if (_running.ContainsKey(projectId)) return ScanQueueing.AlreadyPending;

            DateTime now = DateTime.UtcNow;
            PendingScan requested = new(now, priority);

            if (_withdrawn.Remove(projectId, out PendingScan? withdrawn) && !withdrawn.IsExpired(now))
            {
                if (requested.Outranks(withdrawn)) return Supersede(projectId, requested);

                _queued[projectId] = withdrawn with { QueuedAt = now };
                return ScanQueueing.Revived;
            }

            if (_queued.TryGetValue(projectId, out PendingScan? queued) && !queued.IsExpired(now))
                return requested.Outranks(queued)
                    ? Supersede(projectId, requested)
                    : ScanQueueing.AlreadyPending;

            _queued[projectId] = requested;
            return ScanQueueing.NewJob;
        }
    }

    public CancellationTokenSource? TryStart(Guid projectId, CancellationToken jobToken)
    {
        lock (_lock)
        {
            if (_withdrawn.Remove(projectId)) return null;
            if (!_queued.Remove(projectId) && TrySkipSuperseded(projectId)) return null;
            if (_running.ContainsKey(projectId)) return null;

            CancellationTokenSource cancellation = CancellationTokenSource.CreateLinkedTokenSource(jobToken);
            _running[projectId] = new RunningScan(cancellation);

            return cancellation;
        }
    }

    public ScanCancellation TryCancel(Guid projectId)
    {
        RunningScan? scan;

        lock (_lock)
        {
            if (_queued.Remove(projectId, out PendingScan? queued))
            {
                _withdrawn[projectId] = queued with { QueuedAt = DateTime.UtcNow };
                return ScanCancellation.Withdrawn;
            }

            if (!_running.TryGetValue(projectId, out scan) || scan.Sealed)
                return ScanCancellation.NotCancellable;
        }

        try
        {
            scan.Cancellation.Cancel();
            return ScanCancellation.Interrupted;
        }
        catch (ObjectDisposedException)
        {
            return ScanCancellation.NotCancellable;
        }
    }

    public void Seal(Guid projectId)
    {
        lock (_lock)
        {
            if (_running.TryGetValue(projectId, out RunningScan? scan)) scan.Sealed = true;
        }
    }

    public void Complete(Guid projectId)
    {
        lock (_lock) _running.Remove(projectId);
    }

    private ScanQueueing Supersede(Guid projectId, PendingScan requested)
    {
        _supersededJobs[projectId] = _supersededJobs.GetValueOrDefault(projectId) + 1;
        _queued[projectId] = requested;

        return ScanQueueing.NewJob;
    }

    private bool TrySkipSuperseded(Guid projectId)
    {
        if (!_supersededJobs.TryGetValue(projectId, out int remaining)) return false;

        if (remaining > 1) _supersededJobs[projectId] = remaining - 1;
        else _supersededJobs.Remove(projectId);

        return true;
    }

    private sealed record PendingScan(DateTime QueuedAt, ScanPriority Priority)
    {
        public bool IsExpired(DateTime now) => now - QueuedAt >= QueueExpiry;

        public bool Outranks(PendingScan other) => Priority > other.Priority;
    }

    private sealed class RunningScan(CancellationTokenSource cancellation)
    {
        public CancellationTokenSource Cancellation { get; } = cancellation;

        public bool Sealed { get; set; }
    }
}
