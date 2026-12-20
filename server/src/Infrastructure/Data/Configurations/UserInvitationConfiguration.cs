using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class UserInvitationConfiguration : IEntityTypeConfiguration<UserInvitation>
{
    public void Configure(EntityTypeBuilder<UserInvitation> builder)
    {
        builder.ToTable("UserInvitations");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Email).HasMaxLength(255).IsRequired();
        builder.Property(e => e.TokenHash).HasMaxLength(128).IsRequired();
        builder.Property(e => e.Role).HasConversion<string>().HasMaxLength(30);
        builder.HasIndex(e => e.TokenHash).IsUnique();
        builder.HasIndex(e => e.OrganizationId);
        builder.HasIndex(e => e.Email);

        builder.HasOne(e => e.Organization)
            .WithMany()
            .HasForeignKey(e => e.OrganizationId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.InvitedBy)
            .WithMany()
            .HasForeignKey(e => e.InvitedById)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
