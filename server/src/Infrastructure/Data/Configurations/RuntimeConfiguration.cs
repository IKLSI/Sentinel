using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class RuntimeConfiguration : IEntityTypeConfiguration<Runtime>
{
    public void Configure(EntityTypeBuilder<Runtime> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Name).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Version).HasMaxLength(50).IsRequired();
        builder.Property(e => e.ManifestPath).HasMaxLength(1000);
        builder.HasIndex(e => e.OrganizationId);

        builder.HasOne(e => e.Project)
            .WithMany(p => p.Runtimes)
            .HasForeignKey(e => new { e.ProjectId, e.OrganizationId })
            .HasPrincipalKey(p => new { p.Id, p.OrganizationId })
            .OnDelete(DeleteBehavior.Cascade);
    }
}
