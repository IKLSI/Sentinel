using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class UserSessionConfiguration : IEntityTypeConfiguration<UserSession>
{
    public void Configure(EntityTypeBuilder<UserSession> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property<uint>("xmin").HasColumnName("xmin").HasColumnType("xid").ValueGeneratedOnAddOrUpdate().IsConcurrencyToken();
        builder.Property(e => e.RefreshTokenHash).HasMaxLength(128).IsRequired();
        builder.Property(e => e.PreviousRefreshTokenHash).HasMaxLength(128);
        builder.Property(e => e.UserAgent).HasMaxLength(512);
        builder.Property(e => e.IpAddress).HasMaxLength(64);
        builder.HasIndex(e => e.RefreshTokenHash).IsUnique();
        builder.HasIndex(e => e.PreviousRefreshTokenHash).HasFilter("\"PreviousRefreshTokenHash\" IS NOT NULL");
        builder.HasIndex(e => e.UserId);
        builder.HasIndex(e => e.OrganizationId);

        builder.HasOne(e => e.User)
            .WithMany(u => u.Sessions)
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
