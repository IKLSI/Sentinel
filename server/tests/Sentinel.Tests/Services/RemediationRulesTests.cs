using FluentAssertions;
using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Tests.Services;

public class RemediationRulesTests
{
    [Fact]
    public void SupportsHost_GitHubProject_ReturnsTrue()
    {
        Project project = new Project { RepositoryType = RepositoryType.GitHub };
        Organization organization = new Organization { GitlabBaseUrl = "https://gitlab.example.com" };

        RemediationRules.SupportsHost(project, organization).Should().BeTrue();
    }

    [Fact]
    public void SupportsHost_GitLabComProject_ReturnsTrue()
    {
        Project project = new Project { RepositoryType = RepositoryType.GitLab };
        Organization organization = new Organization { GitlabBaseUrl = null };

        RemediationRules.SupportsHost(project, organization).Should().BeTrue();
    }

    [Fact]
    public void SupportsHost_SelfHostedGitLabProject_ReturnsFalse()
    {
        Project project = new Project { RepositoryType = RepositoryType.GitLab };
        Organization organization = new Organization { GitlabBaseUrl = "https://gitlab.example.com" };

        RemediationRules.SupportsHost(project, organization).Should().BeFalse();
    }

    [Fact]
    public void IsEligible_NoFixedVersion_ReturnsFalse()
    {
        Dependency dependency = new Dependency { Name = "left-pad", CurrentVersion = "1.0.0", IsDirect = true };
        Vulnerability vulnerability = new Vulnerability { FixedVersion = null };

        RemediationRules.IsEligible(dependency, vulnerability).Should().BeFalse();
    }

    [Fact]
    public void IsEligible_CurrentVersionAlreadyFixed_ReturnsFalse()
    {
        Dependency dependency = new Dependency { Name = "axios", CurrentVersion = "1.7.0", IsDirect = true };
        Vulnerability vulnerability = new Vulnerability { FixedVersion = "1.6.0" };

        RemediationRules.IsEligible(dependency, vulnerability).Should().BeFalse();
    }

    [Theory]
    [InlineData("1.2.3", "2.0.0", true)]
    [InlineData("1.2.3", "1.4.0", false)]
    [InlineData("0.3.1", "0.4.0", true)]
    public void IsMajorUpgrade_ComparesCurrentWithFixedVersion(string current, string fixedVersion, bool expected)
    {
        Dependency dependency = new Dependency { CurrentVersion = current };
        Vulnerability vulnerability = new Vulnerability { FixedVersion = fixedVersion };

        RemediationRules.IsMajorUpgrade(dependency, vulnerability).Should().Be(expected);
    }

    [Fact]
    public void RemediableFindings_SkipsSuppressedAndIneligibleVulnerabilities()
    {
        Dependency lodash = DependencyWith("lodash", "4.17.15", true, ("CVE-1", "4.17.21"), ("CVE-2", "4.17.19"));
        Dependency minimist = DependencyWith("minimist", "1.2.0", false, ("CVE-3", "1.2.6"));
        HashSet<string> suppressed = [FindingKeys.ForVulnerability(DependencyEcosystem.Npm, "lodash", "CVE-2")];

        RemediationRules.RemediableFindings([lodash, minimist], suppressed)
            .Select(finding => finding.Vulnerability.CveId)
            .Should().Equal("CVE-1");
    }

    [Fact]
    public void TargetsFor_SeveralVulnerabilitiesOnOnePackage_TargetsTheHighestFixedVersion()
    {
        Dependency lodash = DependencyWith("lodash", "4.17.15", true, ("CVE-1", "4.17.21"), ("CVE-2", "4.17.19"));
        Dependency axios = DependencyWith("axios", "1.6.0", true, ("CVE-3", "1.7.4"));

        IReadOnlyList<RemediationTarget> targets =
            RemediationRules.TargetsFor(RemediationRules.RemediableFindings([lodash, axios], new HashSet<string>()));

        targets.Select(target => (target.PackageName, target.TargetVersion))
            .Should().Equal(("axios", "1.7.4"), ("lodash", "4.17.21"));
        targets[1].Advisories.Select(advisory => advisory.CveId).Should().Equal("CVE-1", "CVE-2");
        targets[1].CurrentVersions.Should().Equal("4.17.15");
    }

    [Fact]
    public void TargetsFor_FixRequiringMajorUpgrade_FlagsTheTarget()
    {
        Dependency express = DependencyWith("express", "4.18.0", true, ("CVE-1", "5.0.1"));

        RemediationRules.TargetsFor(RemediationRules.RemediableFindings([express], new HashSet<string>()))
            .Single().IsMajorUpgrade.Should().BeTrue();
    }

    [Fact]
    public void LibraryUpdates_SkipsTransitiveAndUpToDateDependencies()
    {
        RemediationRules.LibraryUpdates(
            [
                LibraryWith("axios", "1.6.0", "1.7.4"),
                LibraryWith("minimist", "1.2.0", "1.2.6", isDirect: false),
                LibraryWith("lodash", "4.17.21", "4.17.21")
            ])
            .Select(target => target.PackageName)
            .Should().Equal("axios");
    }

    [Fact]
    public void LibraryUpdates_PackageInSeveralManifests_IsMajorAsSoonAsOneVersionIs()
    {
        RemediationTarget target = RemediationRules.LibraryUpdates(
            [LibraryWith("jest", "7.0.1", "8.0.0"), LibraryWith("jest", "8.0.0-rc.1", "8.0.0")]).Single();

        target.CurrentVersions.Should().Equal("7.0.1", "8.0.0-rc.1");
        target.TargetVersion.Should().Be("8.0.0");
        target.IsMajorUpgrade.Should().BeTrue();
    }

    [Fact]
    public void SelectedLibraryUpdates_NothingSelected_KeepsOnlyMinorUpdates()
    {
        RemediationRules.SelectedLibraryUpdates(
            [LibraryWith("axios", "1.6.0", "1.7.4"), LibraryWith("express", "4.18.0", "5.0.1")], [])
            .Select(target => target.PackageName)
            .Should().Equal("axios");
    }

    [Fact]
    public void SelectedLibraryUpdates_MajorSelected_AddsOnlyThatMajorToTheMinorUpdates()
    {
        string expressKey = FindingKeys.ForDependency(DependencyEcosystem.Npm, "express");

        RemediationRules.SelectedLibraryUpdates(
            [
                LibraryWith("axios", "1.6.0", "1.7.4"),
                LibraryWith("express", "4.18.0", "5.0.1"),
                LibraryWith("react", "18.3.0", "19.2.0")
            ], [expressKey])
            .Select(target => target.PackageName)
            .Should().Equal("axios", "express");
    }

    [Theory]
    [InlineData(RemediationStatus.Running, 120, true)]
    [InlineData(RemediationStatus.Queued, 120, true)]
    [InlineData(RemediationStatus.Running, 30, false)]
    [InlineData(RemediationStatus.Opened, 120, false)]
    [InlineData(RemediationStatus.Failed, 120, false)]
    public void IsStale_OnlyInProgressRemediationsPastTheMaximumDuration(RemediationStatus status,
        int minutesSinceUpdate, bool expected)
    {
        DateTime now = new DateTime(2026, 10, 22, 18, 0, 0, DateTimeKind.Utc);
        VulnerabilityRemediation remediation = new VulnerabilityRemediation
        {
            Status = status,
            UpdatedAt = now.AddMinutes(-minutesSinceUpdate)
        };

        RemediationRules.IsStale(remediation, now).Should().Be(expected);
    }

    private static Dependency LibraryWith(string name, string currentVersion, string latestVersion,
        bool isDirect = true) => new()
    {
        Name = name,
        CurrentVersion = currentVersion,
        LatestVersion = latestVersion,
        IsDirect = isDirect,
        IsVersionPinned = true
    };

    private static Dependency DependencyWith(string name, string currentVersion, bool isDirect,
        params (string CveId, string FixedVersion)[] vulnerabilities) => new()
    {
        Name = name,
        CurrentVersion = currentVersion,
        IsDirect = isDirect,
        Vulnerabilities = vulnerabilities
            .Select(vulnerability => new Vulnerability
            {
                CveId = vulnerability.CveId,
                PackageName = name,
                FixedVersion = vulnerability.FixedVersion
            })
            .ToList()
    };
}
