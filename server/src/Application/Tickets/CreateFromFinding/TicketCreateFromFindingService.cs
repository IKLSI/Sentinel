using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.CreateFromFinding;

public class TicketCreateFromFindingService(
    ITicketRepository ticketRepository,
    IProjectRepository projectRepository,
    IUserRepository userRepository,
    ILocalizer localizer,
    TicketCreator ticketCreator,
    IRealtimeNotifier realtimeNotifier,
    ITenantContext tenant,
    TicketCreateFromFindingValidator validator) : IService
{
    public async Task<Result<TicketDto>> ExecuteAsync(CreateTicketFromFindingRequest model,
        CancellationToken cancellationToken)
    {
        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<TicketDto>.From(validationResult);

        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid userId)
            return Result<TicketDto>.Unauthorized();

        if (!await projectRepository.ExistsInOrganizationAsync(model.ProjectId, organizationId, cancellationToken))
            return Result<TicketDto>.NotFound(ErrorCodes.ProjectNotFound);

        string findingKey = model.FindingKey.Trim().ToLowerInvariant();

        Ticket? existing = await ticketRepository.GetOrDefaultOpenForFindingAsync(model.ProjectId, model.Kind, findingKey,
            cancellationToken);

        if (existing != null)
            return await ticketCreator.LoadDtoAsync(existing.Id, cancellationToken);

        Project? project = await projectRepository.GetOrDefaultInOrganizationForFindingAsync(model.ProjectId,
            organizationId, model.Kind, findingKey, cancellationToken);

        if (project == null)
            return Result<TicketDto>.NotFound(ErrorCodes.ProjectNotFound);

        string culture = await userRepository.GetOrDefaultLanguageAsync(userId, cancellationToken)
            ?? LanguageValues.Fr;

        FindingTicketDraft? draft = BuildDraft(project, model.Kind, findingKey,
            new FindingTicketDraftBuilder(localizer, culture));

        if (draft == null)
            return Result<TicketDto>.NotFound(ErrorCodes.TicketFindingNotFound);

        Ticket ticket = new Ticket
        {
            OrganizationId = organizationId,
            ProjectId = project.Id,
            Title = draft.Title,
            Description = draft.Description,
            Priority = draft.Priority,
            Type = draft.Type,
            Status = TicketStatus.New,
            CreatedById = userId,
            FindingKind = model.Kind,
            FindingKey = findingKey,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        try
        {
            await ticketCreator.InsertAsync(ticket, cancellationToken);
        }
        catch (UniqueConstraintViolationException)
        {
            Ticket? concurrent = await ticketRepository.GetOrDefaultOpenForFindingAsync(model.ProjectId, model.Kind, findingKey,
                cancellationToken);

            if (concurrent == null) throw;

            return await ticketCreator.LoadDtoAsync(concurrent.Id, cancellationToken);
        }

        await realtimeNotifier.NotifyOrganizationAsync(organizationId, TicketCreator.CreatedEvent(ticket));

        return await ticketCreator.AuditAndLoadAsync(ticket, cancellationToken);
    }

    private static FindingTicketDraft? BuildDraft(Project project, FindingKind kind, string findingKey,
        FindingTicketDraftBuilder builder) => kind switch
    {
        FindingKind.Vulnerability => FindingLocator.FindVulnerability(project, findingKey) is { } finding
            ? builder.ForVulnerability(finding.Dependency, finding.Vulnerability)
            : null,
        FindingKind.OutdatedDependency => FindingLocator.FindOutdatedDependency(project, findingKey) is { } dependency
            ? builder.ForDependency(dependency)
            : null,
        FindingKind.EolRuntime => FindingLocator.FindEolRuntime(project, findingKey) is { } runtime
            ? builder.ForRuntime(runtime)
            : null,
        _ => null
    };
}
