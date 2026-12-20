using Microsoft.Extensions.Logging;
using Sentinel.Application.Security;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Common.Contracts;
using Sentinel.SharedKernel.Abstractions;
using Sentinel.SharedKernel.Helpers;

namespace Sentinel.Application.Auth.ResetPassword;

public class AuthResetPasswordService(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IPasswordResetTokenRepository tokenRepository,
    IApiKeyRepository apiKeyRepository,
    IUserSessionRepository sessionRepository,
    IUnitOfWorkManager unitOfWorkManager,
    ISystemScope systemScope,
    IAuditLogService auditLog,
    UserSessionCache userSessionCache,
    ILogger<AuthResetPasswordService> logger,
    AuthResetPasswordValidator validator) : IService
{
    public async Task<Result<ApiMessageResponse>> ExecuteAsync(ResetPasswordRequest model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<ApiMessageResponse>.From(validationResult);

        User? user;

        using (systemScope.Enter())
        {
            PasswordResetToken? resetToken = await tokenRepository
                .GetOrDefaultValidByTokenHashAsync(SecureToken.Hash(model.Token), cancellationToken);

            if (resetToken == null)
                return Result<ApiMessageResponse>.Error(ErrorCodes.AuthInvalidResetLink);

            user = await userRepository.GetOrDefaultActiveAsync(resetToken.UserId,
                new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

            if (user == null)
                return Result<ApiMessageResponse>.Error(ErrorCodes.AuthInvalidResetLink);

            using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

            user.PasswordHash = passwordHasher.Hash(model.Password);
            user.RevokeSessions();

            resetToken.IsUsed = true;

            await apiKeyRepository.RevokeAllForUserAsync(user.Id, cancellationToken);
            await sessionRepository.DeleteAllForUserAsync(user.Id, cancellationToken);
            await unitOfWork.CommitAsync(cancellationToken);

            await userSessionCache.InvalidateAsync(user.Id, cancellationToken);
        }

        logger.LogInformation("Password reset for user {UserId}", user.Id);

        auditLog.Log(
            AuditAction.PasswordReset,
            entityType: AuditEntityTypes.User,
            organizationId: user.OrganizationId,
            userId: user.Id,
            entityId: user.Id);

        return ApiMessageResponse.Create(SuccessCodes.AuthPasswordReset);
    }
}
