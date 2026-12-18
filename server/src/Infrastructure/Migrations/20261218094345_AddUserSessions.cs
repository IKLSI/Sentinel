using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class AddUserSessions : Migration
{
    private const string TenantTable = "UserSessions";

    private const string TenantPolicy = @"
DROP POLICY IF EXISTS tenant_isolation ON ""UserSessions"";
CREATE POLICY tenant_isolation ON ""UserSessions""
USING (
    (SELECT current_setting('app.current_org', true) = 'system')
    OR (""OrganizationId"" = (SELECT app_current_org()))
);";

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_Users_PreviousRefreshTokenHash",
            table: "Users");

        migrationBuilder.DropIndex(
            name: "IX_Users_RefreshToken",
            table: "Users");

        migrationBuilder.DropColumn(
            name: "PreviousRefreshTokenHash",
            table: "Users");

        migrationBuilder.DropColumn(
            name: "RefreshToken",
            table: "Users");

        migrationBuilder.DropColumn(
            name: "RefreshTokenExpiry",
            table: "Users");

        migrationBuilder.CreateTable(
            name: "UserSessions",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                RefreshTokenHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                PreviousRefreshTokenHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                LastUsedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UserAgent = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true),
                IpAddress = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserSessions", x => x.Id);
                table.ForeignKey(
                    name: "FK_UserSessions_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_UserSessions_OrganizationId",
            table: "UserSessions",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_UserSessions_PreviousRefreshTokenHash",
            table: "UserSessions",
            column: "PreviousRefreshTokenHash",
            filter: "\"PreviousRefreshTokenHash\" IS NOT NULL");

        migrationBuilder.CreateIndex(
            name: "IX_UserSessions_RefreshTokenHash",
            table: "UserSessions",
            column: "RefreshTokenHash",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_UserSessions_UserId",
            table: "UserSessions",
            column: "UserId");

        migrationBuilder.Sql($"ALTER TABLE \"{TenantTable}\" ENABLE ROW LEVEL SECURITY;");
        migrationBuilder.Sql($"ALTER TABLE \"{TenantTable}\" FORCE ROW LEVEL SECURITY;");
        migrationBuilder.Sql(TenantPolicy);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UserSessions");

        migrationBuilder.AddColumn<string>(
            name: "PreviousRefreshTokenHash",
            table: "Users",
            type: "character varying(128)",
            maxLength: 128,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "RefreshToken",
            table: "Users",
            type: "character varying(128)",
            maxLength: 128,
            nullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "RefreshTokenExpiry",
            table: "Users",
            type: "timestamp with time zone",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_Users_PreviousRefreshTokenHash",
            table: "Users",
            column: "PreviousRefreshTokenHash",
            filter: "\"PreviousRefreshTokenHash\" IS NOT NULL");

        migrationBuilder.CreateIndex(
            name: "IX_Users_RefreshToken",
            table: "Users",
            column: "RefreshToken",
            filter: "\"RefreshToken\" IS NOT NULL");
    }
}
