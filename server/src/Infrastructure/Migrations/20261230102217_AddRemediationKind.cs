using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class AddRemediationKind : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_VulnerabilityRemediations_ProjectId",
            table: "VulnerabilityRemediations");

        migrationBuilder.AddColumn<string>(
            name: "Kind",
            table: "VulnerabilityRemediations",
            type: "character varying(20)",
            maxLength: 20,
            nullable: false,
            defaultValue: "Vulnerabilities");

        migrationBuilder.AddColumn<List<string>>(
            name: "SelectedMajorUpdates",
            table: "VulnerabilityRemediations",
            type: "text[]",
            nullable: false,
            defaultValueSql: "'{}'");

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityRemediations_ProjectId_Kind",
            table: "VulnerabilityRemediations",
            columns: new[] { "ProjectId", "Kind" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_VulnerabilityRemediations_ProjectId_Kind",
            table: "VulnerabilityRemediations");

        migrationBuilder.DropColumn(
            name: "Kind",
            table: "VulnerabilityRemediations");

        migrationBuilder.DropColumn(
            name: "SelectedMajorUpdates",
            table: "VulnerabilityRemediations");

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityRemediations_ProjectId",
            table: "VulnerabilityRemediations",
            column: "ProjectId",
            unique: true);
    }
}
