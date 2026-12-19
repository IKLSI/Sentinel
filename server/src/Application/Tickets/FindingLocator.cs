using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Tickets;

public static class FindingLocator
{
    public static (Dependency Dependency, Vulnerability Vulnerability)? FindVulnerability(Project project,
        string findingKey)
    {
        foreach (Dependency dependency in project.Dependencies)
        {
            Vulnerability? vulnerability = dependency.Vulnerabilities.FirstOrDefault(candidate =>
                FindingKeys.ForVulnerability(dependency, candidate) == findingKey);

            if (vulnerability != null) return (dependency, vulnerability);
        }

        return null;
    }

    public static Dependency? FindOutdatedDependency(Project project, string findingKey) =>
        project.Dependencies.FirstOrDefault(dependency =>
            FindingKeys.ForDependency(dependency.Ecosystem, dependency.Name) == findingKey
            && FindingRules.IsOutdated(dependency));

    public static RuntimeGroup? FindEolRuntime(Project project, string findingKey) =>
        RuntimeGrouping.ByName(project.Runtimes).FirstOrDefault(group =>
            FindingKeys.ForRuntime(group.MostAtRisk.Name) == findingKey && FindingRules.IsEol(group));
}
