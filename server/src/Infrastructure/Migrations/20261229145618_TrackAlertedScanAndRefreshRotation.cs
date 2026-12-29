using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class TrackAlertedScanAndRefreshRotation : Migration
{
    private static readonly (string Name, string Column)[] UserSearchIndexes =
    [
        ("IX_Users_FirstName_Trgm", "FirstName"),
        ("IX_Users_LastName_Trgm", "LastName"),
        ("IX_Users_Email_Trgm", "Email"),
    ];

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        foreach ((string name, _) in UserSearchIndexes)
        {
            migrationBuilder.Sql($"DROP INDEX \"{name}\";");
        }

        migrationBuilder.DropIndex(
            name: "IX_Tickets_Description",
            table: "Tickets");

        migrationBuilder.DropIndex(
            name: "IX_Tickets_Title",
            table: "Tickets");

        migrationBuilder.DropIndex(
            name: "IX_TicketComments_Content",
            table: "TicketComments");

        migrationBuilder.DropIndex(
            name: "IX_Dependencies_Name",
            table: "Dependencies");

        migrationBuilder.RenameColumn(
            name: "LastReliableScanAt",
            table: "Projects",
            newName: "LastAlertedScanAt");

        migrationBuilder.AddColumn<DateTime>(
            name: "RefreshTokenRotatedAt",
            table: "UserSessions",
            type: "timestamp with time zone",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "RefreshTokenRotatedAt",
            table: "UserSessions");

        migrationBuilder.RenameColumn(
            name: "LastAlertedScanAt",
            table: "Projects",
            newName: "LastReliableScanAt");

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_Description",
            table: "Tickets",
            column: "Description")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_Title",
            table: "Tickets",
            column: "Title")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_TicketComments_Content",
            table: "TicketComments",
            column: "Content")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_Dependencies_Name",
            table: "Dependencies",
            column: "Name")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        foreach ((string name, string column) in UserSearchIndexes)
        {
            migrationBuilder.Sql($"CREATE INDEX \"{name}\" ON \"Users\" USING gin (\"{column}\" gin_trgm_ops);");
        }
    }
}
