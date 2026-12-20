using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.GetById;

public class TicketGetByIdService(
    ITicketRepository ticketRepository,
    TicketDetailLoader detailLoader,
    IProjectRepository projectRepository,
    ITenantContext tenant) : IService
{
    public async Task<Result<TicketDto>> ExecuteAsync(Guid ticketId, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<TicketDto>.Unauthorized();

        TicketDetailRow? ticket = await ticketRepository.GetOrDefaultDetailAsync(ticketId, cancellationToken);

        if (ticket == null)
            return Result<TicketDto>.NotFound(ErrorCodes.TicketNotFound);

        TicketDto dto = await detailLoader.ToDtoAsync(ticket, cancellationToken);
        dto.Finding = await ResolveFindingAsync(ticket, organizationId, cancellationToken);

        return dto;
    }

    private async Task<TicketFindingDto?> ResolveFindingAsync(TicketDetailRow ticket, Guid organizationId,
        CancellationToken cancellationToken)
    {
        if (ticket is not { ProjectId: Guid projectId, FindingKind: FindingKind kind, FindingKey: string key }
            || kind == FindingKind.EolRuntime)
            return null;

        Project? project = await projectRepository.GetOrDefaultInOrganizationForFindingAsync(projectId,
            organizationId, kind, key, cancellationToken);

        return project == null ? null : TicketFindingMapper.Resolve(project, kind, key);
    }
}
