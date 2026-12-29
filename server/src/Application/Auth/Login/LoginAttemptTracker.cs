using System.Collections.Concurrent;

namespace Sentinel.Application.Auth.Login;

public sealed class LoginAttemptTracker
{
    public const int MaxFailures = 5;
    public const int MaxAccountFailures = 50;

    private const int PurgeThreshold = 10_000;
    private static readonly TimeSpan FailureWindow = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);

    private readonly ConcurrentDictionary<string, LoginAttempts> _attempts = new(StringComparer.OrdinalIgnoreCase);

    public bool IsLockedOut(string key) =>
        _attempts.TryGetValue(key, out LoginAttempts? attempts)
        && attempts.LockedUntil is DateTime lockedUntil
        && lockedUntil > DateTime.UtcNow;

    public bool RecordFailure(string key, int maxFailures = MaxFailures)
    {
        DateTime now = DateTime.UtcNow;

        if (_attempts.Count > PurgeThreshold) PurgeExpired(now);

        LoginAttempts attempts = _attempts.AddOrUpdate(
            key,
            _ => new LoginAttempts(1, now, null),
            (_, current) => Increment(current, now, maxFailures));

        return attempts.LockedUntil != null;
    }

    public void Reset(string key) => _attempts.TryRemove(key, out _);

    private static LoginAttempts Increment(LoginAttempts current, DateTime now, int maxFailures)
    {
        if (current.LockedUntil is DateTime lockedUntil)
            return lockedUntil > now ? current : new LoginAttempts(1, now, null);

        if (now - current.WindowStart > FailureWindow)
            return new LoginAttempts(1, now, null);

        int failures = current.Failures + 1;

        return failures >= maxFailures
            ? new LoginAttempts(failures, current.WindowStart, now.Add(LockoutDuration))
            : current with { Failures = failures };
    }

    private void PurgeExpired(DateTime now)
    {
        foreach ((string key, LoginAttempts attempts) in _attempts)
        {
            bool windowExpired = now - attempts.WindowStart > FailureWindow;
            bool lockExpired = attempts.LockedUntil is not DateTime lockedUntil || lockedUntil <= now;

            if (windowExpired && lockExpired) _attempts.TryRemove(key, out _);
        }
    }

    private sealed record LoginAttempts(int Failures, DateTime WindowStart, DateTime? LockedUntil);
}
