using Sentinel.Application.Audit;
using Sentinel.Application.Security;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;

namespace Sentinel.Application.Jobs;

public class PasswordResetRequestJob(
    IUserRepository userRepository,
    IPasswordResetTokenRepository tokenRepository,
    IUnitOfWorkManager unitOfWorkManager,
    ISystemScope systemScope,
    IJobScheduler jobs,
    IAuditLogService auditLog,
    QueuedTokenProtector tokenProtector)
{
    private const int TokenValidityHours = 1;

    public async Task ExecuteAsync(string email, CancellationToken cancellationToken)
    {
        string rawToken = SecureToken.Generate();
        User? user;

        using (systemScope.Enter())
        {
            user = await userRepository.GetOrDefaultActiveByEmailAsync(email,
                new() { AsNoTracking = true, AsSplitQuery = false, Includes = null }, cancellationToken);

            if (user == null) return;

            await tokenRepository.InvalidatePendingAsync(email, cancellationToken);

            PasswordResetToken resetToken = new PasswordResetToken
            {
                UserId = user.Id,
                Email = email,
                TokenHash = SecureToken.Hash(rawToken),
                ExpiresAt = DateTime.UtcNow.AddHours(TokenValidityHours)
            };

            using IUnitOfWork unitOfWork = unitOfWorkManager.NewUnitOfWork();

            await tokenRepository.AddAsync(resetToken, cancellationToken);
            await unitOfWork.CommitAsync(cancellationToken);
        }

        string protectedToken = tokenProtector.Protect(rawToken);

        jobs.Enqueue<SendPasswordResetEmailJob>(JobQueues.Emails, j => j.ExecuteAsync(email, protectedToken,
            CancellationToken.None));

        auditLog.Log(
            AuditAction.PasswordResetRequested,
            entityType: AuditEntityTypes.User,
            organizationId: user.OrganizationId,
            userId: user.Id,
            entityId: user.Id);
    }
}
