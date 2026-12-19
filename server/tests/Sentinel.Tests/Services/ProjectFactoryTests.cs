using FluentAssertions;
using Sentinel.Application.Projects.Create;
using Sentinel.Domain.Entities;

namespace Sentinel.Tests.Services;

public class ProjectFactoryTests
{
    [Theory]
    [InlineData("https://github.com/acme/app", RepositoryType.GitHub)]
    [InlineData("https://gitlab.com/acme/app", RepositoryType.GitLab)]
    [InlineData("https://gitlab.example.org/acme/app", RepositoryType.GitLab)]
    public void Create_DerivesTheRepositoryTypeFromTheHost(string url, RepositoryType expected)
    {
        Project project = ProjectFactory.Create(Guid.NewGuid(),
            new CreateProjectDto { Name = "app", RepositoryUrl = url });

        project.RepositoryType.Should().Be(expected);
    }
}
