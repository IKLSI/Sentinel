using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class AddRemediationQuotaAndSessionConcurrency : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<uint>(
            name: "xmin",
            table: "UserSessions",
            type: "xid",
            rowVersion: true,
            nullable: false,
            defaultValue: 0u);

        migrationBuilder.AddColumn<DateOnly>(
            name: "RemediationQuotaMonth",
            table: "Organizations",
            type: "date",
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "RemediationQuotaUsed",
            table: "Organizations",
            type: "integer",
            nullable: false,
            defaultValue: 0);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "xmin",
            table: "UserSessions");

        migrationBuilder.DropColumn(
            name: "RemediationQuotaMonth",
            table: "Organizations");

        migrationBuilder.DropColumn(
            name: "RemediationQuotaUsed",
            table: "Organizations");
    }
}
