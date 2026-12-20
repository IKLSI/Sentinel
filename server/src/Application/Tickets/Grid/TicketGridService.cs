using Sentinel.Application.Common;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Repositories;
using Sentinel.Application.Common.Contracts;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.Grid;

public class TicketGridService(
    ITicketRepository ticketRepository,
    ITenantContext tenant,
    TicketGridValidator validator) : IService
{
    public async Task<Result<PagedResult<TicketDto>>> ExecuteAsync(TicketGridModel model,
        CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<PagedResult<TicketDto>>.Unauthorized();

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<PagedResult<TicketDto>>.From(validationResult);

        PagedList<TicketGridRow> page = await ticketRepository.SearchAsync(organizationId,
            TicketFilterParser.Build(model), model.SortBy, model.SortDirection, model.NormalizedPage,
            model.NormalizedPageSize, cancellationToken);

        return new PagedResult<TicketDto>
        {
            Items = page.Items.Select(TicketMapper.ToDto).ToList(),
            TotalCount = page.TotalCount,
            Page = model.NormalizedPage,
            PageSize = model.NormalizedPageSize
        };
    }
}
