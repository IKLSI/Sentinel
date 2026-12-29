using Microsoft.Extensions.Logging;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Auth.Login;

public class AuthLoginService(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IUnitOfWorkManager unitOfWorkManager,
    SessionTokenIssuer sessionTokenIssuer,
    ISystemScope systemScope,
    IAuditLogService auditLog,
    IRefreshTokenStore refreshTokenStore,
    ILogger<AuthLoginService> logger,
    AuthLoginValidator validator,
    LoginAttemptTracker loginAttempts,
    IClientAddressProvider clientAddress) : IService
{
    public async Task<Result<LoginResponse>> ExecuteAsync(LoginRequest model, CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<LoginResponse>.From(validationResult);

        string email = model.Email.Trim();
        string attemptKey = $"{email}|{ClientNetwork.KeyOf(clientAddress.Current)}";

        if (loginAttempts.IsLockedOut(attemptKey) || loginAttempts.IsLockedOut(email))
            return Result<LoginResponse>.Unauthorized(ErrorCodes.AuthTooManyAttempts);

        User? user;
        string accessToken;
        string refreshToken;

        using (systemScope.Enter())
        {
            IReadOnlyList<User> candidates = await userRepository
                .ListActiveByEmailAsync(email, new() { AsNoTracking = false, AsSplitQuery = false }, cancellationToken);

            user = ResolveSingleMatch(candidates, model.Password);

            if (user == null)
            {
                bool networkLockedOut = loginAttempts.RecordFailure(attemptKey);
                bool accountLockedOut = loginAttempts.RecordFailure(email, LoginAttemptTracker.MaxAccountFailures);

                auditLog.Log(
                    AuditAction.LoginFailed,
                    entityType: AuditEntityTypes.User,
                    organizationId: candidates.Count == 1 ? candidates[0].OrganizationId : null,
                    userId: candidates.Count == 1 ? candidates[0].Id : null,
                    entityId: candidates.Count == 1 ? candidates[0].Id : null);

                return Result<LoginResponse>.Unauthorized(networkLockedOut || accountLockedOut
                    ? ErrorCodes.AuthTooManyAttempts
                    : ErrorCodes.AuthInvalidCredentials);
            }

            loginAttempts.Reset(attemptKey);

            if (!user.IsEmailVerified)
                return Result<LoginResponse>.Forbidden(ErrorCodes.AuthEmailNotVerified);

            using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

            (accessToken, refreshToken) = await sessionTokenIssuer.StartAsync(user, cancellationToken);
            user.LastLoginAt = DateTime.UtcNow;

            await unitOfWork.CommitAsync(cancellationToken);
        }

        refreshTokenStore.Write(refreshToken);

        auditLog.Log(
            AuditAction.Login,
            entityType: AuditEntityTypes.User,
            organizationId: user.OrganizationId,
            userId: user.Id,
            entityId: user.Id);

        return new LoginResponse
        {
            AccessToken = accessToken,
            User = UserProfileMapper.ToProfile(user)
        };
    }

    private User? ResolveSingleMatch(IReadOnlyList<User> candidates, string password)
    {
        if (candidates.Count == 0)
        {
            passwordHasher.VerifyAgainstDecoy(password);
            return null;
        }

        User? match = null;

        foreach (User candidate in candidates)
        {
            if (!passwordHasher.Verify(password, candidate.PasswordHash)) continue;

            if (match != null)
            {
                logger.LogWarning(
                    "Several accounts match login {Email} — sign-in refused as ambiguous",
                    candidate.Email);
                return null;
            }

            match = candidate;
        }

        return match;
    }
}
