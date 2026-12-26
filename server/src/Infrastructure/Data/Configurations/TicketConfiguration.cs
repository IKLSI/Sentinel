using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class TicketConfiguration : IEntityTypeConfiguration<Ticket>
{
    private const string TicketPriorityRankSql =
        """CASE "Priority" WHEN 'Critical' THEN 4 WHEN 'High' THEN 3 WHEN 'Medium' THEN 2 ELSE 1 END""";

    public void Configure(EntityTypeBuilder<Ticket> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property<uint>("xmin").HasColumnName("xmin").HasColumnType("xid").ValueGeneratedOnAddOrUpdate().IsConcurrencyToken();
        builder.Property(e => e.Title).HasMaxLength(FieldLengths.TicketTitle).IsRequired();
        builder.Property(e => e.Priority).HasConversion<string>().HasMaxLength(20);
        builder.Property(e => e.PriorityRank)
            .HasComputedColumnSql(TicketPriorityRankSql, stored: true);
        builder.Property(e => e.Type).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(e => e.FindingKind).HasConversion<string>().HasMaxLength(30);
        builder.Property(e => e.FindingKey).HasMaxLength(FieldLengths.FindingKey);

        builder.HasIndex(e => new { e.OrganizationId, e.Number }).IsUnique();
        builder.HasIndex(e => e.AssignedToId);
        builder.HasIndex(e => e.ProjectId);
        builder.HasIndex(e => new { e.OrganizationId, e.UpdatedAt });
        builder.HasIndex(e => new { e.OrganizationId, e.CreatedAt });
        builder.HasIndex(e => new { e.OrganizationId, e.Priority, e.Status });
        builder.HasIndex(e => new { e.OrganizationId, e.Status, e.PriorityRank, e.CreatedAt });
        builder.HasIndex(e => new { e.OrganizationId, e.PriorityRank, e.CreatedAt });
        builder.HasIndex(e => e.Title).HasMethod("gin").HasOperators("gin_trgm_ops");
        builder.HasIndex(e => e.Description).HasMethod("gin").HasOperators("gin_trgm_ops");
        builder.HasIndex(e => new { e.ProjectId, e.FindingKind, e.FindingKey })
            .IsUnique()
            .HasFilter("\"FindingKey\" IS NOT NULL AND \"Status\" IN ('New', 'InProgress', 'Testing')");

        builder.HasOne(e => e.Organization)
            .WithMany()
            .HasForeignKey(e => e.OrganizationId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.Project)
            .WithMany(p => p.Tickets)
            .HasForeignKey(e => e.ProjectId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(e => e.AssignedTo)
            .WithMany()
            .HasForeignKey(e => e.AssignedToId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(e => e.CreatedBy)
            .WithMany()
            .HasForeignKey(e => e.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
