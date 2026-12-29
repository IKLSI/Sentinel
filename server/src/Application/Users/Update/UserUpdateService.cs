using Sentinel.Application.Security;
using Sentinel.Application.Common;
using Sentinel.Application.Audit;
using Sentinel.Application.Jobs;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Realtime;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Abstractions;

namespace Sentinel.Application.Users.Update;

public class UserUpdateService(
    IUserRepository userRepository,
    LastAdminGuard lastAdminGuard,
    IApiKeyRepository apiKeyRepository,
    IUserSessionRepository sessionRepository,
    IPasswordResetTokenRepository passwordResetTokenRepository,
    IUnitOfWorkManager unitOfWorkManager,
    IAuditLogService auditLog,
    IRealtimeNotifier realtimeNotifier,
    IJobScheduler jobs,
    UserSessionCache userSessionCache,
    ITenantContext tenant,
    UserUpdateValidator validator) : IService
{
    public async Task<Result<UserDto>> ExecuteAsync(Guid userId, UpdateUserDto model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<UserDto>.From(validationResult);

        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid currentUserId)
            return Result<UserDto>.Unauthorized();

        UserRole? newRole = EnumValue.ParseOrNull<UserRole>(model.Role);
        UserAccessStatus? newAccessStatus = EnumValue.ParseOrNull<UserAccessStatus>(model.AccessStatus);

        User? updatedUser = null;
        Result<UserDto>? failure = null;
        AccessChange change = default;

        await unitOfWorkManager.ExecuteInTransactionAsync(async token =>
        {
            updatedUser = null;
            failure = null;

            User? tracked = await userRepository.GetOrDefaultInOrganizationAsync(userId, organizationId,
                new() { AsNoTracking = false, AsSplitQuery = false, Includes = null }, token);

            if (tracked == null)
            {
                failure = Result<UserDto>.NotFound(ErrorCodes.UserNotFound);
                return;
            }

            change = AccessChange.Resolve(tracked, newRole, newAccessStatus);

            if (userId == currentUserId && change.ChangesAccess)
            {
                failure = Result<UserDto>.Error(ErrorCodes.UserCannotChangeOwnAccess);
                return;
            }

            if (change.RemovesActiveAdmin
                && await lastAdminGuard.IsLastActiveAdminAsync(organizationId, userId, token))
            {
                failure = Result<UserDto>.Error(ErrorCodes.UserLastAdminRequired);
                return;
            }

            if (!string.IsNullOrEmpty(model.FirstName)) tracked.FirstName = model.FirstName;
            if (!string.IsNullOrEmpty(model.LastName)) tracked.LastName = model.LastName;
            if (newAccessStatus.HasValue) tracked.AccessStatus = newAccessStatus.Value;
            if (newRole.HasValue) tracked.Role = newRole.Value;
            if (change.InvalidatesSessions) tracked.TokenVersion++;

            if (change.WillSuspend)
            {
                await apiKeyRepository.RevokeAllForUserAsync(userId, token);
                await passwordResetTokenRepository.InvalidatePendingForUserAsync(userId, token);
                await sessionRepository.DeleteAllForUserAsync(userId, token);
            }

            updatedUser = tracked;
        }, cancellationToken);

        if (failure != null)
            return failure;

        if (updatedUser == null)
            return Result<UserDto>.NotFound(ErrorCodes.UserNotFound);

        if (change.InvalidatesSessions)
            await userSessionCache.InvalidateAsync(userId, cancellationToken);

        if (change.SuspensionTransition)
            jobs.Enqueue<SendAccountSuspendedEmailJob>(JobQueues.Emails, j => j.ExecuteAsync(userId,
                CancellationToken.None));

        await realtimeNotifier.NotifyOrganizationAsync(organizationId,
            new RealtimeEvent(RealtimeResources.Users));

        auditLog.LogForTenant(
            AuditAction.UserUpdated,
            entityType: AuditEntityTypes.User,
            entityId: userId);

        return UserMapper.ToDto(updatedUser);
    }

    private readonly record struct AccessChange(
        bool ChangesAccess,
        bool InvalidatesSessions,
        bool WillSuspend,
        bool SuspensionTransition,
        bool RemovesActiveAdmin)
    {
        public static AccessChange Resolve(User user, UserRole? newRole, UserAccessStatus? newAccessStatus)
        {
            bool roleChanges = newRole.HasValue && newRole.Value != user.Role;
            bool willSuspend = newAccessStatus == UserAccessStatus.Suspended;
            bool wasActiveAdmin = user.Role == UserRole.Admin && user.AccessStatus == UserAccessStatus.Active;
            bool staysActiveAdmin = (newRole ?? user.Role) == UserRole.Admin
                && (newAccessStatus ?? user.AccessStatus) == UserAccessStatus.Active;

            return new AccessChange(
                ChangesAccess: roleChanges
                    || (newAccessStatus.HasValue && newAccessStatus.Value != user.AccessStatus),
                InvalidatesSessions: roleChanges || willSuspend,
                WillSuspend: willSuspend,
                SuspensionTransition: willSuspend && user.AccessStatus == UserAccessStatus.Active,
                RemovesActiveAdmin: wasActiveAdmin && !staysActiveAdmin);
        }
    }
}
