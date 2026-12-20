using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;

namespace Sentinel.Infrastructure.Data.Configurations;

public class OrganizationConfiguration : IEntityTypeConfiguration<Organization>
{
    public void Configure(EntityTypeBuilder<Organization> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Name).HasMaxLength(FieldLengths.OrganizationName).IsRequired();
        builder.Property(e => e.Slug).HasMaxLength(100).IsRequired();
        builder.HasIndex(e => e.Slug).IsUnique();
        builder.Property(e => e.AlertMinSeverity).HasConversion<string>().HasMaxLength(20);
        builder.Property(e => e.GithubToken).HasMaxLength(2000);
        builder.Property(e => e.GitlabToken).HasMaxLength(2000);
        builder.Property(e => e.GitlabBaseUrl).HasMaxLength(FieldLengths.GitLabBaseUrl);
    }
}
