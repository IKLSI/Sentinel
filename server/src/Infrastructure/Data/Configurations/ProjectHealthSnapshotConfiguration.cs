using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class ProjectHealthSnapshotConfiguration : IEntityTypeConfiguration<ProjectHealthSnapshot>
{
    public void Configure(EntityTypeBuilder<ProjectHealthSnapshot> builder)
    {
        builder.ToTable(table => table.HasCheckConstraint("CK_ProjectHealthSnapshots_Score", "\"Score\" BETWEEN 0 AND 100"));
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Grade).HasMaxLength(2).IsRequired();
        builder.HasIndex(e => new { e.ProjectId, e.Day }).IsUnique();
        builder.HasIndex(e => new { e.OrganizationId, e.Day });

        builder.HasOne(e => e.Project)
            .WithMany()
            .HasForeignKey(e => e.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
