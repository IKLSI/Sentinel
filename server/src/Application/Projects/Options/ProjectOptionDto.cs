using System.Linq.Expressions;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Projects.Options;

public class ProjectOptionDto
{
    public static readonly Expression<Func<Project, ProjectOptionDto>> FromProject = project => new ProjectOptionDto
    {
        Id = project.Id,
        Name = project.Name
    };

    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
}
