using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Email).HasMaxLength(255).IsRequired();
        builder.Property(e => e.FirstName).HasMaxLength(FieldLengths.PersonName).IsRequired();
        builder.Property(e => e.LastName).HasMaxLength(FieldLengths.PersonName).IsRequired();
        builder.Property(e => e.PasswordHash).HasMaxLength(255).IsRequired();
        builder.Property(e => e.Role).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.Language).HasMaxLength(10);
        builder.Property(e => e.AccessStatus).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(e => e.Theme).HasConversion(
            v => v.ToString().ToLowerInvariant(),
            v => Enum.Parse<ThemeType>(v, ignoreCase: true)
        ).HasMaxLength(10);
        builder.HasIndex(e => new { e.OrganizationId, e.Email }).IsUnique();
        builder.HasIndex(e => e.Email).IsUnique();

        builder.HasOne(e => e.Organization)
            .WithMany(o => o.Users)
            .HasForeignKey(e => e.OrganizationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
