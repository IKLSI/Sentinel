using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    private static AuditAction AuditActionFromStorage(string stored) =>
        Enum.TryParse(stored, out AuditAction action) ? action : AuditAction.Unknown;

    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Action)
            .HasConversion(action => action.ToString(), stored => AuditActionFromStorage(stored))
            .HasMaxLength(50)
            .IsRequired();
        builder.Property(e => e.EntityType).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Jti).HasMaxLength(36);
        builder.HasIndex(e => e.Jti);

        builder.HasIndex(e => e.CreatedAt);
        builder.HasIndex(e => e.OrganizationId);
        builder.HasIndex(e => e.UserId);
        builder.HasIndex(e => new { e.EntityType, e.EntityId, e.CreatedAt });
    }
}
