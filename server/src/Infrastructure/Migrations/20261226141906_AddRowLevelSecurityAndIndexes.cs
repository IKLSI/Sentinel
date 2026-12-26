using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class AddRowLevelSecurityAndIndexes : Migration
{
    private const string CreateCurrentOrgFunction = """
        CREATE OR REPLACE FUNCTION app_current_org() RETURNS uuid
        LANGUAGE sql
        STABLE
        PARALLEL SAFE
        AS $$
            SELECT CASE
                WHEN current_setting('app.current_org', true) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                    THEN current_setting('app.current_org', true)::uuid
            END
        $$;
        GRANT EXECUTE ON FUNCTION app_current_org() TO PUBLIC;
        """;

    private const string RevokeSupabaseApiRoles = """
        DO $$
        DECLARE
            api_role text;
        BEGIN
            FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
                IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
                    EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', api_role);
                    EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', api_role);
                    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
                    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', api_role);
                END IF;
            END LOOP;
        END
        $$;
        """;

    private const string CurrentOrgId = "(SELECT app_current_org())";

    private static readonly (string Table, string Match)[] TenantPolicies =
    [
        ("Organizations", $"\"Id\" = {CurrentOrgId}"),
        ("Users", OwnedByCurrentOrg),
        ("UserInvitations", OwnedByCurrentOrg),
        ("UserSessions", OwnedByCurrentOrg),
        ("ApiKeys", OwnedByCurrentOrg),
        ("AuditLogs", OwnedByCurrentOrg),
        ("Projects", OwnedByCurrentOrg),
        ("ProjectHealthSnapshots", OwnedByCurrentOrg),
        ("Dependencies", OwnedByCurrentOrg),
        ("Runtimes", OwnedByCurrentOrg),
        ("Vulnerabilities", OwnedByCurrentOrg),
        ("VulnerabilityResolutions", OwnedByCurrentOrg),
        ("VulnerabilitySuppressions", OwnedByCurrentOrg),
        ("VulnerabilityRemediations", OwnedByCurrentOrg),
        ("Tickets", OwnedByCurrentOrg),
        ("TicketComments", OwnedThrough("Tickets", "TicketComments", "TicketId")),
        ("TicketHistories", OwnedThrough("Tickets", "TicketHistories", "TicketId")),
        ("TicketAttachments", OwnedThrough("Tickets", "TicketAttachments", "TicketId")),
        ("PasswordResetTokens", OwnedThrough("Users", "PasswordResetTokens", "UserId")),
        ("EmailVerificationTokens", OwnedThrough("Users", "EmailVerificationTokens", "UserId")),
    ];

    private static readonly (string Name, string Column)[] UserSearchIndexes =
    [
        ("IX_Users_FirstName_Trgm", "FirstName"),
        ("IX_Users_LastName_Trgm", "LastName"),
        ("IX_Users_Email_Trgm", "Email"),
    ];

    private static readonly (string Table, string OnDelete)[] ProjectOwnedTables =
    [
        ("ProjectHealthSnapshots", "CASCADE"),
        ("VulnerabilityResolutions", "CASCADE"),
        ("VulnerabilitySuppressions", "CASCADE"),
        ("VulnerabilityRemediations", "CASCADE"),
        ("Tickets", "SET NULL (\"ProjectId\")"),
    ];

    private const string UrgentTicketsIndex = "IX_Tickets_Open_Urgent";

    private static string SameOrganizationConstraint(string table) => $"FK_{table}_Projects_SameOrganization";

    private static string OwnedByCurrentOrg => $"\"OrganizationId\" = {CurrentOrgId}";

    private static string OwnedThrough(string parentTable, string table, string foreignKey) =>
        $"EXISTS (SELECT 1 FROM \"{parentTable}\" parent WHERE parent.\"Id\" = \"{table}\".\"{foreignKey}\" AND parent.\"OrganizationId\" = {CurrentOrgId})";

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(CreateCurrentOrgFunction);

        foreach ((string table, string match) in TenantPolicies)
        {
            migrationBuilder.Sql($"""
                ALTER TABLE "{table}" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE "{table}" FORCE ROW LEVEL SECURITY;
                CREATE POLICY tenant_isolation ON "{table}"
                USING (
                    (SELECT current_setting('app.current_org', true) = 'system')
                    OR ({match})
                );
                """);
        }

        migrationBuilder.Sql(RevokeSupabaseApiRoles);

        foreach ((string table, string onDelete) in ProjectOwnedTables)
        {
            migrationBuilder.Sql($"""
                ALTER TABLE "{table}" ADD CONSTRAINT "{SameOrganizationConstraint(table)}"
                FOREIGN KEY ("ProjectId", "OrganizationId") REFERENCES "Projects" ("Id", "OrganizationId")
                ON DELETE {onDelete};
                """);
        }

        foreach ((string name, string column) in UserSearchIndexes)
        {
            migrationBuilder.Sql($"CREATE INDEX \"{name}\" ON \"Users\" USING gin (\"{column}\" gin_trgm_ops);");
        }

        migrationBuilder.Sql($"""
            CREATE INDEX "{UrgentTicketsIndex}" ON "Tickets" ("OrganizationId", "PriorityRank" DESC, "CreatedAt")
            WHERE "Status" IN ('New', 'InProgress', 'Testing');
            """);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql($"DROP INDEX \"{UrgentTicketsIndex}\";");

        foreach ((string name, _) in UserSearchIndexes)
        {
            migrationBuilder.Sql($"DROP INDEX \"{name}\";");
        }

        foreach ((string table, _) in ProjectOwnedTables)
        {
            migrationBuilder.Sql($"ALTER TABLE \"{table}\" DROP CONSTRAINT \"{SameOrganizationConstraint(table)}\";");
        }

        foreach ((string table, _) in TenantPolicies)
        {
            migrationBuilder.Sql($"""
                DROP POLICY tenant_isolation ON "{table}";
                ALTER TABLE "{table}" NO FORCE ROW LEVEL SECURITY;
                ALTER TABLE "{table}" DISABLE ROW LEVEL SECURITY;
                """);
        }

        migrationBuilder.Sql("DROP FUNCTION app_current_org();");
    }
}
