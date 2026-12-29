using FluentAssertions;
using Sentinel.Infrastructure.Http;

namespace Sentinel.Tests.Services;

public class InFlightRequestCoalescerTests
{
    [Fact]
    public async Task RunAsync_ConcurrentCallsOnSameKey_ShareASingleFetch()
    {
        InFlightRequestCoalescer sut = new InFlightRequestCoalescer();
        TaskCompletionSource<string> gate = new TaskCompletionSource<string>();
        int calls = 0;

        Func<Task<string>> fetch = () =>
        {
            Interlocked.Increment(ref calls);
            return gate.Task;
        };

        Task<string> first = sut.RunAsync("key", fetch, TestContext.Current.CancellationToken);
        Task<string> second = sut.RunAsync("key", fetch, TestContext.Current.CancellationToken);

        gate.SetResult("value");

        (await Task.WhenAll(first, second)).Should().AllBe("value");
        calls.Should().Be(1);
    }

    [Fact]
    public async Task RunAsync_AfterCompletion_FetchesAgain()
    {
        InFlightRequestCoalescer sut = new InFlightRequestCoalescer();
        int calls = 0;

        await sut.RunAsync("key", () => Task.FromResult(Interlocked.Increment(ref calls)),
            TestContext.Current.CancellationToken);
        int second = await sut.RunAsync("key", () => Task.FromResult(Interlocked.Increment(ref calls)),
            TestContext.Current.CancellationToken);

        second.Should().Be(2);
    }

    [Fact]
    public async Task RunAsync_DifferentKeys_AreNotShared()
    {
        InFlightRequestCoalescer sut = new InFlightRequestCoalescer();
        TaskCompletionSource<string> gate = new TaskCompletionSource<string>();

        Task<string> running = sut.RunAsync("a", () => gate.Task, TestContext.Current.CancellationToken);
        Task<string> other = sut.RunAsync("b", () => Task.FromResult("B"), TestContext.Current.CancellationToken);

        gate.SetResult("A");

        (await running, await other).Should().Be(("A", "B"));
    }

    [Fact]
    public async Task RunAsync_WhenFirstWaiterIsCancelled_LaterCallerStillSharesTheRunningFetch()
    {
        InFlightRequestCoalescer sut = new InFlightRequestCoalescer();
        TaskCompletionSource<string> gate = new TaskCompletionSource<string>();
        int calls = 0;

        Func<Task<string>> fetch = () =>
        {
            Interlocked.Increment(ref calls);
            return gate.Task;
        };

        using CancellationTokenSource cancelled = new CancellationTokenSource();
        Task<string> first = sut.RunAsync("key", fetch, cancelled.Token);
        await cancelled.CancelAsync();
        await FluentActions.Awaiting(() => first).Should().ThrowAsync<OperationCanceledException>();

        Task<string> second = sut.RunAsync("key", fetch, TestContext.Current.CancellationToken);
        gate.SetResult("value");

        (await second).Should().Be("value");
        calls.Should().Be(1);
    }
}
