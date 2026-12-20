using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class DependencyConfiguration : IEntityTypeConfiguration<Dependency>
{
    public void Configure(EntityTypeBuilder<Dependency> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Name).HasMaxLength(200).IsRequired();
        builder.Property(e => e.CurrentVersion).HasMaxLength(100).IsRequired();
        builder.Property(e => e.LatestVersion).HasMaxLength(100);
        builder.Property(e => e.ManifestPath).HasMaxLength(1000);
        builder.Property(e => e.Publisher).HasMaxLength(500);
        builder.Property(e => e.License).HasMaxLength(500);
        builder.Property(e => e.Type).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.Ecosystem).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.Status).HasConversion<string>().HasMaxLength(30);
        builder.HasIndex(e => e.OrganizationId);
        builder.HasIndex(e => e.Name).HasMethod("gin").HasOperators("gin_trgm_ops");
        builder.HasAlternateKey(e => new { e.Id, e.OrganizationId });

        builder.HasOne(e => e.Project)
            .WithMany(p => p.Dependencies)
            .HasForeignKey(e => new { e.ProjectId, e.OrganizationId })
            .HasPrincipalKey(p => new { p.Id, p.OrganizationId })
            .OnDelete(DeleteBehavior.Cascade);
    }
}
