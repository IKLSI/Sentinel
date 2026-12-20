using Sentinel.Application.Common;
using Sentinel.Application.Jobs;
using Sentinel.Application.Audit;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Common.Contracts;
using Sentinel.SharedKernel.Abstractions;
using Sentinel.SharedKernel.Helpers;

namespace Sentinel.Application.Auth.ResendVerification;

public class AuthResendVerificationService(
    IUserRepository userRepository,
    IEmailVerificationTokenRepository tokenRepository,
    IUnitOfWorkManager unitOfWorkManager,
    ISystemScope systemScope,
    IJobScheduler jobs,
    IAuditLogService auditLog,
    QueuedTokenProtector tokenProtector,
    AuthResendVerificationValidator validator) : IService
{
    private const int VerificationValidityHours = 48;

    public async Task<Result<ApiMessageResponse>> ExecuteAsync(ResendVerificationRequest model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<ApiMessageResponse>.From(validationResult);

        string email = model.Email.ToLowerInvariant().Trim();
        string rawToken = SecureToken.Generate();
        User? user;

        using (systemScope.Enter())
        {
            user = await userRepository.GetOrDefaultByEmailAsync(email,
                new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

            if (user == null || user.IsEmailVerified)
                return ApiMessageResponse.Create(SuccessCodes.AuthVerificationResent);

            await tokenRepository.InvalidatePendingAsync(email, cancellationToken);

            EmailVerificationToken verificationToken = new EmailVerificationToken
            {
                UserId = user.Id,
                Email = email,
                TokenHash = SecureToken.Hash(rawToken),
                ExpiresAt = DateTime.UtcNow.AddHours(VerificationValidityHours)
            };

            using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

            await tokenRepository.AddAsync(verificationToken, cancellationToken);
            await unitOfWork.CommitAsync(cancellationToken);
        }

        string protectedToken = tokenProtector.Protect(rawToken);

        jobs.Enqueue<SendEmailVerificationJob>(JobQueues.Emails, j => j.ExecuteAsync(email, protectedToken,
            CancellationToken.None));

        auditLog.Log(
            AuditAction.EmailVerificationResent,
            entityType: AuditEntityTypes.User,
            organizationId: user.OrganizationId,
            userId: user.Id,
            entityId: user.Id);

        return ApiMessageResponse.Create(SuccessCodes.AuthVerificationResent);
    }
}
