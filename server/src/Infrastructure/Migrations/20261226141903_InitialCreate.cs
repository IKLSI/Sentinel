using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Sentinel.Infrastructure.Migrations;

/// <inheritdoc />
public partial class InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterDatabase()
            .Annotation("Npgsql:PostgresExtension:pg_trgm", ",,");

        migrationBuilder.CreateTable(
            name: "AuditLogs",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: true),
                UserId = table.Column<Guid>(type: "uuid", nullable: true),
                Action = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                EntityType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                EntityId = table.Column<Guid>(type: "uuid", nullable: true),
                Jti = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AuditLogs", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "DataProtectionKeys",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                FriendlyName = table.Column<string>(type: "text", nullable: true),
                Xml = table.Column<string>(type: "text", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_DataProtectionKeys", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Organizations",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                Slug = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                SecurityAlertsEnabled = table.Column<bool>(type: "boolean", nullable: false),
                AlertMinSeverity = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                GithubToken = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                GitlabToken = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                GitlabBaseUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                TicketCounter = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Organizations", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Projects",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                RepositoryUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                Branch = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true),
                RootPath = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                BadgeToken = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                TeamsWebhookUrl = table.Column<string>(type: "character varying(4096)", maxLength: 4096, nullable: true),
                RepositoryType = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                LastScanAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                LastScanError = table.Column<string>(type: "text", nullable: true),
                LastScanErrorDetail = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                LastReliableScanAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                LastScannedCommitSha = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                HealthScore = table.Column<int>(type: "integer", nullable: true),
                HealthGrade = table.Column<string>(type: "character varying(2)", maxLength: 2, nullable: true),
                Coverage = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                ScanFrequency = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                InventoryCounts_Dependencies = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_UpToDateDependencies = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_MinorUpdates = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_MajorUpdates = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_MajorUpdatesInProduction = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_DeprecatedDependencies = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_VulnerableDependencies = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_Vulnerabilities = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_CriticalVulnerabilities = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_HighVulnerabilities = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_MediumVulnerabilities = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_LowVulnerabilities = table.Column<int>(type: "integer", nullable: false),
                InventoryCounts_KnownExploitedVulnerabilities = table.Column<int>(type: "integer", nullable: false),
                xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Projects", x => x.Id);
                table.UniqueConstraint("AK_Projects_Id_OrganizationId", x => new { x.Id, x.OrganizationId });
                table.CheckConstraint("CK_Projects_HealthScore", "\"HealthScore\" BETWEEN 0 AND 100");
                table.ForeignKey(
                    name: "FK_Projects_Organizations_OrganizationId",
                    column: x => x.OrganizationId,
                    principalTable: "Organizations",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Users",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                Email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                PasswordHash = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                FirstName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                LastName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                Role = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                AccessStatus = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                IsEmailVerified = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                LastLoginAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                TokenVersion = table.Column<int>(type: "integer", nullable: false),
                Theme = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                Language = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Users", x => x.Id);
                table.ForeignKey(
                    name: "FK_Users_Organizations_OrganizationId",
                    column: x => x.OrganizationId,
                    principalTable: "Organizations",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Dependencies",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                CurrentVersion = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                LatestVersion = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                Publisher = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                License = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                IsDeprecated = table.Column<bool>(type: "boolean", nullable: false),
                IsVersionPinned = table.Column<bool>(type: "boolean", nullable: false),
                ManifestPath = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                Type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                IsDirect = table.Column<bool>(type: "boolean", nullable: false),
                Ecosystem = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Dependencies", x => x.Id);
                table.UniqueConstraint("AK_Dependencies_Id_OrganizationId", x => new { x.Id, x.OrganizationId });
                table.ForeignKey(
                    name: "FK_Dependencies_Projects_ProjectId_OrganizationId",
                    columns: x => new { x.ProjectId, x.OrganizationId },
                    principalTable: "Projects",
                    principalColumns: new[] { "Id", "OrganizationId" },
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "ProjectHealthSnapshots",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                Day = table.Column<DateOnly>(type: "date", nullable: false),
                Score = table.Column<int>(type: "integer", nullable: false),
                Grade = table.Column<string>(type: "character varying(2)", maxLength: 2, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ProjectHealthSnapshots", x => x.Id);
                table.CheckConstraint("CK_ProjectHealthSnapshots_Score", "\"Score\" BETWEEN 0 AND 100");
                table.ForeignKey(
                    name: "FK_ProjectHealthSnapshots_Projects_ProjectId",
                    column: x => x.ProjectId,
                    principalTable: "Projects",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Runtimes",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                Version = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                EolDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                IsEol = table.Column<bool>(type: "boolean", nullable: true),
                IsMinimumConstraint = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Runtimes", x => x.Id);
                table.ForeignKey(
                    name: "FK_Runtimes_Projects_ProjectId_OrganizationId",
                    columns: x => new { x.ProjectId, x.OrganizationId },
                    principalTable: "Projects",
                    principalColumns: new[] { "Id", "OrganizationId" },
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "VulnerabilityRemediations",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                BranchName = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: false),
                Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                RunnerJobId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                MergeRequestUrl = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                FailureCode = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                ConfigTicketHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                ConfigTicketExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                CompletionTicketHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                RequestedById = table.Column<Guid>(type: "uuid", nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_VulnerabilityRemediations", x => x.Id);
                table.ForeignKey(
                    name: "FK_VulnerabilityRemediations_Projects_ProjectId",
                    column: x => x.ProjectId,
                    principalTable: "Projects",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "VulnerabilityResolutions",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                CveId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                DetectedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                ResolvedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_VulnerabilityResolutions", x => x.Id);
                table.ForeignKey(
                    name: "FK_VulnerabilityResolutions_Projects_ProjectId",
                    column: x => x.ProjectId,
                    principalTable: "Projects",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "VulnerabilitySuppressions",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                FindingKey = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                Reason = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                CreatedById = table.Column<Guid>(type: "uuid", nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_VulnerabilitySuppressions", x => x.Id);
                table.ForeignKey(
                    name: "FK_VulnerabilitySuppressions_Projects_ProjectId",
                    column: x => x.ProjectId,
                    principalTable: "Projects",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "ApiKeys",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                CreatedById = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                KeyHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                Prefix = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                LastUsedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                IsRevoked = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ApiKeys", x => x.Id);
                table.ForeignKey(
                    name: "FK_ApiKeys_Organizations_OrganizationId",
                    column: x => x.OrganizationId,
                    principalTable: "Organizations",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_ApiKeys_Users_CreatedById",
                    column: x => x.CreatedById,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "EmailVerificationTokens",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                Email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                TokenHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                IsUsed = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_EmailVerificationTokens", x => x.Id);
                table.ForeignKey(
                    name: "FK_EmailVerificationTokens_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "PasswordResetTokens",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                Email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                TokenHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                IsUsed = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_PasswordResetTokens", x => x.Id);
                table.ForeignKey(
                    name: "FK_PasswordResetTokens_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Tickets",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Number = table.Column<int>(type: "integer", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                ProjectId = table.Column<Guid>(type: "uuid", nullable: true),
                Title = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                Description = table.Column<string>(type: "text", nullable: false),
                Priority = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                PriorityRank = table.Column<int>(type: "integer", nullable: false, computedColumnSql: "CASE \"Priority\" WHEN 'Critical' THEN 4 WHEN 'High' THEN 3 WHEN 'Medium' THEN 2 ELSE 1 END", stored: true),
                Type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                AssignedToId = table.Column<Guid>(type: "uuid", nullable: true),
                CreatedById = table.Column<Guid>(type: "uuid", nullable: true),
                FindingKind = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                FindingKey = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                AutoResolvedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Tickets", x => x.Id);
                table.ForeignKey(
                    name: "FK_Tickets_Organizations_OrganizationId",
                    column: x => x.OrganizationId,
                    principalTable: "Organizations",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Tickets_Projects_ProjectId",
                    column: x => x.ProjectId,
                    principalTable: "Projects",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.SetNull);
                table.ForeignKey(
                    name: "FK_Tickets_Users_AssignedToId",
                    column: x => x.AssignedToId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.SetNull);
                table.ForeignKey(
                    name: "FK_Tickets_Users_CreatedById",
                    column: x => x.CreatedById,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "UserInvitations",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                Email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                Role = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                TokenHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                InvitedById = table.Column<Guid>(type: "uuid", nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                AcceptedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserInvitations", x => x.Id);
                table.ForeignKey(
                    name: "FK_UserInvitations_Organizations_OrganizationId",
                    column: x => x.OrganizationId,
                    principalTable: "Organizations",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_UserInvitations_Users_InvitedById",
                    column: x => x.InvitedById,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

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

        migrationBuilder.CreateTable(
            name: "Vulnerabilities",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                DependencyId = table.Column<Guid>(type: "uuid", nullable: false),
                OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                CveId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                CveAlias = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                CvssScore = table.Column<decimal>(type: "numeric(4,1)", precision: 4, scale: 1, nullable: false),
                Description = table.Column<string>(type: "text", nullable: false),
                PackageName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                FixedVersion = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                Severity = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                DetectedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                EpssScore = table.Column<decimal>(type: "numeric(6,5)", precision: 6, scale: 5, nullable: true),
                EpssPercentile = table.Column<decimal>(type: "numeric(6,5)", precision: 6, scale: 5, nullable: true),
                IsKnownExploited = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Vulnerabilities", x => x.Id);
                table.ForeignKey(
                    name: "FK_Vulnerabilities_Dependencies_DependencyId_OrganizationId",
                    columns: x => new { x.DependencyId, x.OrganizationId },
                    principalTable: "Dependencies",
                    principalColumns: new[] { "Id", "OrganizationId" },
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "TicketAttachments",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                TicketId = table.Column<Guid>(type: "uuid", nullable: false),
                UploadedById = table.Column<Guid>(type: "uuid", nullable: false),
                FileName = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                Content = table.Column<byte[]>(type: "bytea", nullable: true),
                ContentLength = table.Column<long>(type: "bigint", nullable: false),
                ContentType = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_TicketAttachments", x => x.Id);
                table.ForeignKey(
                    name: "FK_TicketAttachments_Tickets_TicketId",
                    column: x => x.TicketId,
                    principalTable: "Tickets",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_TicketAttachments_Users_UploadedById",
                    column: x => x.UploadedById,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "TicketComments",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                TicketId = table.Column<Guid>(type: "uuid", nullable: false),
                AuthorId = table.Column<Guid>(type: "uuid", nullable: false),
                Content = table.Column<string>(type: "text", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_TicketComments", x => x.Id);
                table.ForeignKey(
                    name: "FK_TicketComments_Tickets_TicketId",
                    column: x => x.TicketId,
                    principalTable: "Tickets",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_TicketComments_Users_AuthorId",
                    column: x => x.AuthorId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "TicketHistories",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                TicketId = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: true),
                Field = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                OldValue = table.Column<string>(type: "text", nullable: true),
                NewValue = table.Column<string>(type: "text", nullable: true),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_TicketHistories", x => x.Id);
                table.ForeignKey(
                    name: "FK_TicketHistories_Tickets_TicketId",
                    column: x => x.TicketId,
                    principalTable: "Tickets",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_TicketHistories_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_ApiKeys_CreatedById",
            table: "ApiKeys",
            column: "CreatedById");

        migrationBuilder.CreateIndex(
            name: "IX_ApiKeys_KeyHash",
            table: "ApiKeys",
            column: "KeyHash",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_ApiKeys_OrganizationId",
            table: "ApiKeys",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_AuditLogs_CreatedAt",
            table: "AuditLogs",
            column: "CreatedAt");

        migrationBuilder.CreateIndex(
            name: "IX_AuditLogs_EntityType_EntityId_CreatedAt",
            table: "AuditLogs",
            columns: new[] { "EntityType", "EntityId", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_AuditLogs_OrganizationId",
            table: "AuditLogs",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_AuditLogs_UserId_CreatedAt",
            table: "AuditLogs",
            columns: new[] { "UserId", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Dependencies_Name",
            table: "Dependencies",
            column: "Name")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_Dependencies_OrganizationId",
            table: "Dependencies",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_Dependencies_ProjectId_OrganizationId",
            table: "Dependencies",
            columns: new[] { "ProjectId", "OrganizationId" });

        migrationBuilder.CreateIndex(
            name: "IX_EmailVerificationTokens_Email",
            table: "EmailVerificationTokens",
            column: "Email");

        migrationBuilder.CreateIndex(
            name: "IX_EmailVerificationTokens_TokenHash",
            table: "EmailVerificationTokens",
            column: "TokenHash",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_EmailVerificationTokens_UserId",
            table: "EmailVerificationTokens",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Organizations_Slug",
            table: "Organizations",
            column: "Slug",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_PasswordResetTokens_Email",
            table: "PasswordResetTokens",
            column: "Email");

        migrationBuilder.CreateIndex(
            name: "IX_PasswordResetTokens_TokenHash",
            table: "PasswordResetTokens",
            column: "TokenHash",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_PasswordResetTokens_UserId",
            table: "PasswordResetTokens",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_ProjectHealthSnapshots_OrganizationId_Day",
            table: "ProjectHealthSnapshots",
            columns: new[] { "OrganizationId", "Day" });

        migrationBuilder.CreateIndex(
            name: "IX_ProjectHealthSnapshots_ProjectId_Day",
            table: "ProjectHealthSnapshots",
            columns: new[] { "ProjectId", "Day" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Projects_BadgeToken",
            table: "Projects",
            column: "BadgeToken",
            unique: true,
            filter: "\"BadgeToken\" IS NOT NULL");

        migrationBuilder.CreateIndex(
            name: "IX_Projects_OrganizationId",
            table: "Projects",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_Projects_ScanFrequency_LastScanAt",
            table: "Projects",
            columns: new[] { "ScanFrequency", "LastScanAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Runtimes_OrganizationId",
            table: "Runtimes",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_Runtimes_ProjectId_OrganizationId",
            table: "Runtimes",
            columns: new[] { "ProjectId", "OrganizationId" });

        migrationBuilder.CreateIndex(
            name: "IX_TicketAttachments_TicketId",
            table: "TicketAttachments",
            column: "TicketId");

        migrationBuilder.CreateIndex(
            name: "IX_TicketAttachments_UploadedById",
            table: "TicketAttachments",
            column: "UploadedById");

        migrationBuilder.CreateIndex(
            name: "IX_TicketComments_AuthorId",
            table: "TicketComments",
            column: "AuthorId");

        migrationBuilder.CreateIndex(
            name: "IX_TicketComments_Content",
            table: "TicketComments",
            column: "Content")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_TicketComments_TicketId_CreatedAt",
            table: "TicketComments",
            columns: new[] { "TicketId", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_TicketHistories_TicketId_CreatedAt",
            table: "TicketHistories",
            columns: new[] { "TicketId", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_TicketHistories_UserId",
            table: "TicketHistories",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_AssignedToId",
            table: "Tickets",
            column: "AssignedToId");

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_CreatedById",
            table: "Tickets",
            column: "CreatedById");

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_Description",
            table: "Tickets",
            column: "Description")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_OrganizationId_CreatedAt",
            table: "Tickets",
            columns: new[] { "OrganizationId", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_OrganizationId_Number",
            table: "Tickets",
            columns: new[] { "OrganizationId", "Number" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_OrganizationId_Priority_Status",
            table: "Tickets",
            columns: new[] { "OrganizationId", "Priority", "Status" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_OrganizationId_PriorityRank_CreatedAt",
            table: "Tickets",
            columns: new[] { "OrganizationId", "PriorityRank", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_OrganizationId_Status_PriorityRank_CreatedAt",
            table: "Tickets",
            columns: new[] { "OrganizationId", "Status", "PriorityRank", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_OrganizationId_UpdatedAt",
            table: "Tickets",
            columns: new[] { "OrganizationId", "UpdatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_ProjectId",
            table: "Tickets",
            column: "ProjectId");

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_ProjectId_FindingKind_FindingKey",
            table: "Tickets",
            columns: new[] { "ProjectId", "FindingKind", "FindingKey" },
            unique: true,
            filter: "\"FindingKey\" IS NOT NULL AND \"Status\" IN ('New', 'InProgress', 'Testing')");

        migrationBuilder.CreateIndex(
            name: "IX_Tickets_Title",
            table: "Tickets",
            column: "Title")
            .Annotation("Npgsql:IndexMethod", "gin")
            .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });

        migrationBuilder.CreateIndex(
            name: "IX_UserInvitations_Email",
            table: "UserInvitations",
            column: "Email");

        migrationBuilder.CreateIndex(
            name: "IX_UserInvitations_InvitedById",
            table: "UserInvitations",
            column: "InvitedById");

        migrationBuilder.CreateIndex(
            name: "IX_UserInvitations_OrganizationId",
            table: "UserInvitations",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_UserInvitations_TokenHash",
            table: "UserInvitations",
            column: "TokenHash",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Users_Email",
            table: "Users",
            column: "Email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Users_OrganizationId",
            table: "Users",
            column: "OrganizationId");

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

        migrationBuilder.CreateIndex(
            name: "IX_Vulnerabilities_DependencyId_OrganizationId",
            table: "Vulnerabilities",
            columns: new[] { "DependencyId", "OrganizationId" });

        migrationBuilder.CreateIndex(
            name: "IX_Vulnerabilities_OrganizationId_DetectedAt",
            table: "Vulnerabilities",
            columns: new[] { "OrganizationId", "DetectedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Vulnerabilities_OrganizationId_Severity_DetectedAt",
            table: "Vulnerabilities",
            columns: new[] { "OrganizationId", "Severity", "DetectedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityRemediations_OrganizationId",
            table: "VulnerabilityRemediations",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityRemediations_ProjectId",
            table: "VulnerabilityRemediations",
            column: "ProjectId",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityResolutions_OrganizationId_DetectedAt",
            table: "VulnerabilityResolutions",
            columns: new[] { "OrganizationId", "DetectedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityResolutions_OrganizationId_ResolvedAt",
            table: "VulnerabilityResolutions",
            columns: new[] { "OrganizationId", "ResolvedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilityResolutions_ProjectId",
            table: "VulnerabilityResolutions",
            column: "ProjectId");

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilitySuppressions_OrganizationId",
            table: "VulnerabilitySuppressions",
            column: "OrganizationId");

        migrationBuilder.CreateIndex(
            name: "IX_VulnerabilitySuppressions_ProjectId_FindingKey",
            table: "VulnerabilitySuppressions",
            columns: new[] { "ProjectId", "FindingKey" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "ApiKeys");

        migrationBuilder.DropTable(
            name: "AuditLogs");

        migrationBuilder.DropTable(
            name: "DataProtectionKeys");

        migrationBuilder.DropTable(
            name: "EmailVerificationTokens");

        migrationBuilder.DropTable(
            name: "PasswordResetTokens");

        migrationBuilder.DropTable(
            name: "ProjectHealthSnapshots");

        migrationBuilder.DropTable(
            name: "Runtimes");

        migrationBuilder.DropTable(
            name: "TicketAttachments");

        migrationBuilder.DropTable(
            name: "TicketComments");

        migrationBuilder.DropTable(
            name: "TicketHistories");

        migrationBuilder.DropTable(
            name: "UserInvitations");

        migrationBuilder.DropTable(
            name: "UserSessions");

        migrationBuilder.DropTable(
            name: "Vulnerabilities");

        migrationBuilder.DropTable(
            name: "VulnerabilityRemediations");

        migrationBuilder.DropTable(
            name: "VulnerabilityResolutions");

        migrationBuilder.DropTable(
            name: "VulnerabilitySuppressions");

        migrationBuilder.DropTable(
            name: "Tickets");

        migrationBuilder.DropTable(
            name: "Dependencies");

        migrationBuilder.DropTable(
            name: "Users");

        migrationBuilder.DropTable(
            name: "Projects");

        migrationBuilder.DropTable(
            name: "Organizations");

        migrationBuilder.AlterDatabase()
            .OldAnnotation("Npgsql:PostgresExtension:pg_trgm", ",,");
    }
}
