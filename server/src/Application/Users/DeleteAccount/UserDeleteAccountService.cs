using Sentinel.Application.Security;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.DeleteAccount;

public class UserDeleteAccountService(
    IUserRepository userRepository,
    LastAdminGuard lastAdminGuard,
    IPasswordHasher passwordHasher,
    IAuditLogRepository auditLogRepository,
    IApiKeyRepository apiKeyRepository,
    IUserSessionRepository sessionRepository,
    IPasswordResetTokenRepository passwordResetTokenRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    UserSessionCache userSessionCache,
    ITenantContext tenant) : IService
{
    public async Task<Result> ExecuteAsync(DeleteAccountDto model, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid currentUserId)
            return Result.Unauthorized();

        User? user = await userRepository.GetOrDefaultInOrganizationAsync(currentUserId, organizationId,
            new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, cancellationToken);

        if (user == null)
            return Result.NotFound(ErrorCodes.UserNotFound);

        if (!passwordHasher.Verify(model.Password, user.PasswordHash))
            return Result.Error(ErrorCodes.UserWrongPassword);

        bool lastAdminBlocked = false;

        await unitOfWorkManager.ExecuteInTransactionAsync(async token =>
        {
            User? tracked = await userRepository.GetOrDefaultInOrganizationAsync(currentUserId, organizationId,
                new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, token);

            if (tracked == null) return;

            if (tracked.Role == UserRole.Admin && tracked.AccessStatus == UserAccessStatus.Active
                && await lastAdminGuard.IsLastActiveAdminAsync(organizationId, currentUserId, token))
            {
                lastAdminBlocked = true;
                return;
            }

            await auditLogRepository.DetachUserAsync(currentUserId, token);
            await apiKeyRepository.RevokeAllForUserAsync(currentUserId, token);
            await sessionRepository.DeleteAllForUserAsync(currentUserId, token);
            await passwordResetTokenRepository.InvalidatePendingForUserAsync(currentUserId, token);

            Anonymize(tracked);
        }, cancellationToken);

        if (lastAdminBlocked)
            return Result.Error(ErrorCodes.UserCannotDeleteLastAdmin);

        await userSessionCache.InvalidateAsync(currentUserId, cancellationToken);

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Users));

        auditLog.Log(
            AuditAction.AccountDeleted,
            entityType: AuditEntityTypes.User,
            organizationId: organizationId,
            entityId: currentUserId,
            jti: tenant.Jti);

        return Result.NoContent();
    }

    private static void Anonymize(User user)
    {
        user.Email = $"supprime_{user.Id}@sentinel.invalid";
        user.FirstName = "Utilisateur";
        user.LastName = "Supprimé";
        user.PasswordHash = string.Empty;
        user.AccessStatus = UserAccessStatus.Suspended;
        user.RevokeSessions();
    }
}
