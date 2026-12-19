using FluentAssertions;
using Sentinel.Application.Tickets;
using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Tests.Services;

public class TicketFindingMapperTests
{
    [Fact]
    public void Resolve_QuandLaFailleExiste_ExposeSesDetails()
    {
        (Project project, Dependency dependency, Vulnerability vulnerability) = NewProject("CVE-2026-1234");

        TicketFindingDto? finding = TicketFindingMapper.Resolve(project, FindingKind.Vulnerability,
            FindingKeys.ForVulnerability(dependency, vulnerability));

        finding.Should().BeEquivalentTo(new TicketFindingDto
        {
            DependencyName = "cross-spawn",
            Ecosystem = "Npm",
            InstalledVersion = "7.0.6",
            FixedVersion = "7.1.0",
            LatestVersion = "7.2.0",
            DependencyType = "Prod",
            IsDirect = true,
            Severity = "Critical",
            CvssScore = 9.5m,
            EpssScore = 0.42m,
            IsKnownExploited = true,
            Reference = "CVE-2026-1234",
            ReferenceUrl = "https://nvd.nist.gov/vuln/detail/CVE-2026-1234",
            Summary = "Injection de commande"
        });
    }

    [Fact]
    public void Resolve_SansAliasCve_PointeVersOsv()
    {
        (Project project, Dependency dependency, Vulnerability vulnerability) = NewProject(null);

        TicketFindingDto? finding = TicketFindingMapper.Resolve(project, FindingKind.Vulnerability,
            FindingKeys.ForVulnerability(dependency, vulnerability));

        finding!.Reference.Should().Be("GHSA-xxxx");
        finding.ReferenceUrl.Should().Be("https://osv.dev/vulnerability/GHSA-xxxx");
    }

    [Fact]
    public void Resolve_QuandLaFailleNExistePlus_RenvoieNull()
    {
        (Project project, _, _) = NewProject("CVE-2026-1234");

        TicketFindingMapper.Resolve(project, FindingKind.Vulnerability,
                FindingKeys.ForVulnerability(DependencyEcosystem.Npm, "cross-spawn", "GHSA-inconnue"))
            .Should().BeNull();
    }

    [Fact]
    public void Resolve_DependanceObsolete_ExposeLesVersionsSansDonneesDeFaille()
    {
        (Project project, Dependency dependency, _) = NewProject("CVE-2026-1234");

        TicketFindingDto? finding = TicketFindingMapper.Resolve(project, FindingKind.OutdatedDependency,
            FindingKeys.ForDependency(dependency.Ecosystem, dependency.Name));

        finding!.InstalledVersion.Should().Be("7.0.6");
        finding.LatestVersion.Should().Be("7.2.0");
        finding.Severity.Should().BeNull();
        finding.Reference.Should().BeNull();
    }

    [Fact]
    public void Resolve_RuntimeEnFinDeVie_RenvoieNull()
    {
        (Project project, _, _) = NewProject("CVE-2026-1234");

        TicketFindingMapper.Resolve(project, FindingKind.EolRuntime, "nodejs").Should().BeNull();
    }

    private static (Project Project, Dependency Dependency, Vulnerability Vulnerability) NewProject(string? cveAlias)
    {
        Vulnerability vulnerability = new()
        {
            CveId = "GHSA-xxxx",
            CveAlias = cveAlias,
            PackageName = "cross-spawn",
            Severity = VulnerabilitySeverity.Critical,
            CvssScore = 9.5m,
            EpssScore = 0.42m,
            IsKnownExploited = true,
            FixedVersion = "7.1.0",
            Description = " Injection de commande "
        };
        Dependency dependency = new()
        {
            Name = "cross-spawn",
            Ecosystem = DependencyEcosystem.Npm,
            CurrentVersion = "7.0.6",
            LatestVersion = "7.2.0",
            Status = DependencyStatus.MinorUpdate,
            Type = DependencyType.Prod,
            IsDirect = true,
            Vulnerabilities = [vulnerability]
        };

        return (new Project { Dependencies = [dependency] }, dependency, vulnerability);
    }
}
