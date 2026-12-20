using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.CountUnassignedCritical;

public class UnassignedCriticalTicketCountService(ITicketRepository ticketRepository, ITenantContext tenant)
    : IService
{
    public async Task<Result<UnassignedCriticalTicketCountDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<UnassignedCriticalTicketCountDto>.Unauthorized();

        return new UnassignedCriticalTicketCountDto
        {
            Count = await ticketRepository.CountOpenUnassignedCriticalAsync(organizationId, cancellationToken)
        };
    }
}
