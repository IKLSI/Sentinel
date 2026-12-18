using System.Text.Json;
using FluentAssertions;
using Sentinel.Application.Scanning;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;

namespace Sentinel.Tests.Services;

public class ScanFailureCausesTests
{
    public static TheoryData<Exception, string> CategorizedExceptions => new()
    {
        { new TimeoutException(), ErrorCodes.ScanFailureTimeout },
        { new TaskCanceledException(), ErrorCodes.ScanFailureTimeout },
        { new HttpRequestException(), ErrorCodes.ScanFailureNetwork },
        { new PersistenceException("db", new InvalidOperationException()), ErrorCodes.ScanFailureStorage },
        { new JsonException(), ErrorCodes.ScanFailureUnreadableData },
        { new FormatException(), ErrorCodes.ScanFailureUnreadableData },
        { new InvalidOperationException(), ErrorCodes.ScanFailureInternal },
    };

    [Theory]
    [MemberData(nameof(CategorizedExceptions))]
    public void Of_ReturnsTheCauseMatchingTheExceptionType(Exception exception, string expectedCause)
    {
        string cause = ScanFailureCauses.Of(exception);

        cause.Should().Be(expectedCause);
    }

    [Fact]
    public void Of_WhenTheCauseIsWrapped_ReturnsTheCauseOfTheInnerException()
    {
        Exception exception = new InvalidOperationException("wrapper", new HttpRequestException());

        string cause = ScanFailureCauses.Of(exception);

        cause.Should().Be(ErrorCodes.ScanFailureNetwork);
    }
}
