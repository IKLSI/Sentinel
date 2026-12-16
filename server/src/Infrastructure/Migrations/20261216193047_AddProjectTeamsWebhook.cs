using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class AddProjectTeamsWebhook : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "TeamsWebhookUrl",
            table: "Projects",
            type: "character varying(4096)",
            maxLength: 4096,
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "TeamsWebhookUrl",
            table: "Projects");
    }
}
