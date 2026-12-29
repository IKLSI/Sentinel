using Sentinel.Application.Abstractions;
using Sentinel.Application.Common;
using Sentinel.Application.Common.Contracts;
using Sentinel.Application.Jobs;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;

namespace Sentinel.Application.Auth.ForgotPassword;

public class AuthForgotPasswordService(
    IJobScheduler jobs,
    AuthForgotPasswordValidator validator) : IService
{
    public async Task<Result<ApiMessageResponse>> ExecuteAsync(ForgotPasswordRequest model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<ApiMessageResponse>.From(validationResult);

        string email = model.Email.ToLowerInvariant();

        jobs.Enqueue<PasswordResetRequestJob>(JobQueues.Emails, job => job.ExecuteAsync(email,
            CancellationToken.None));

        return ApiMessageResponse.Create(SuccessCodes.AuthPasswordResetRequested);
    }
}
