using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Sentinel.API.Contracts;
using Sentinel.API.Controllers;
using Sentinel.Application.Common;
using Sentinel.Domain.Constants;

namespace Sentinel.Tests.Controllers;

public class BaseControllerTests
{
    public static TheoryData<Result, int, string> UncodedFailures => new()
    {
        { Result.NotFound(), StatusCodes.Status404NotFound, ErrorCodes.NotFound },
        { Result.Unauthorized(), StatusCodes.Status401Unauthorized, ErrorCodes.Unauthorized },
        { Result.Forbidden(), StatusCodes.Status403Forbidden, ErrorCodes.Forbidden }
    };

    [Theory]
    [MemberData(nameof(UncodedFailures))]
    public void ToActionResult_FailureWithoutCode_FallsBackToTheCommonCode(Result result, int status,
        string expectedCode)
    {
        ObjectResult response = new TestController().Map(result).Should().BeAssignableTo<ObjectResult>().Subject;

        response.StatusCode.Should().Be(status);
        ApiErrorResponse error = response.Value.Should().BeOfType<ApiErrorResponse>().Subject;
        error.Code.Should().Be(expectedCode);
        error.Status.Should().Be(status);
    }

    [Fact]
    public void ToActionResult_NotFoundWithCode_KeepsTheSpecificCode()
    {
        ObjectResult response = new TestController().Map(Result.NotFound(ErrorCodes.ProjectNotFound))
            .Should().BeAssignableTo<ObjectResult>().Subject;

        response.Value.Should().BeOfType<ApiErrorResponse>().Which.Code.Should().Be(ErrorCodes.ProjectNotFound);
    }

    private sealed class TestController : BaseController
    {
        public ActionResult Map(Result result) => ToActionResult(result);
    }
}
