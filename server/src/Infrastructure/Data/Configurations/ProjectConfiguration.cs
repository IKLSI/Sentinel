using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class ProjectConfiguration : IEntityTypeConfiguration<Project>
{
    public void Configure(EntityTypeBuilder<Project> builder)
    {
        builder.ToTable(table => table.HasCheckConstraint("CK_Projects_HealthScore", "\"HealthScore\" BETWEEN 0 AND 100"));
        builder.HasKey(e => e.Id);
        builder.Property<uint>("xmin").HasColumnName("xmin").HasColumnType("xid").ValueGeneratedOnAddOrUpdate().IsConcurrencyToken();
        builder.Property(e => e.Name).HasMaxLength(FieldLengths.ProjectName).IsRequired();
        builder.Property(e => e.RepositoryType).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.ScanFrequency).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.Coverage).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.HealthGrade).HasMaxLength(2);
        builder.Property(e => e.LastScannedCommitSha).HasMaxLength(64);
        builder.Property(e => e.Branch).HasMaxLength(FieldLengths.Branch);
        builder.Property(e => e.RepositoryUrl).HasMaxLength(FieldLengths.RepositoryUrl);
        builder.Property(e => e.RootPath).HasMaxLength(500);
        builder.Property(e => e.LastScanErrorDetail).HasMaxLength(500);
        builder.Property(e => e.BadgeToken).HasMaxLength(64);
        builder.Property(e => e.TeamsWebhookUrl).HasMaxLength(4096);
        builder.HasIndex(e => e.BadgeToken).IsUnique().HasFilter("\"BadgeToken\" IS NOT NULL");
        builder.HasIndex(e => e.OrganizationId);
        builder.HasAlternateKey(e => new { e.Id, e.OrganizationId });
        builder.HasIndex(e => new { e.ScanFrequency, e.LastScanAt });
        builder.OwnsOne(e => e.InventoryCounts);
        builder.Navigation(e => e.InventoryCounts).IsRequired();

        builder.HasOne(e => e.Organization)
            .WithMany()
            .HasForeignKey(e => e.OrganizationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
