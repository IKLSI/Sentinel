using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class TicketCommentConfiguration : IEntityTypeConfiguration<TicketComment>
{
    public void Configure(EntityTypeBuilder<TicketComment> builder)
    {
        builder.HasKey(e => e.Id);
        builder.HasIndex(e => e.TicketId);
        builder.HasIndex(e => e.CreatedAt);
        builder.HasIndex(e => e.Content).HasMethod("gin").HasOperators("gin_trgm_ops");

        builder.HasOne(e => e.Ticket)
            .WithMany(t => t.Comments)
            .HasForeignKey(e => e.TicketId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.Author)
            .WithMany()
            .HasForeignKey(e => e.AuthorId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
