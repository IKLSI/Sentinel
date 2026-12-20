using Sentinel.Application.Common;
using Sentinel.Application.Common.Contracts;
using Sentinel.Domain.Abstractions;
using Sentinel.Domain.Abstractions.Persistence;
using Sentinel.Domain.Repositories;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.Grid;

public class UserGridService(IUserRepository userRepository, ITenantContext tenant, UserGridValidator validator)
    : IService
{
    public async Task<Result<PagedResult<UserDto>>> ExecuteAsync(UserGridModel model, CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId)
            return Result<PagedResult<UserDto>>.Unauthorized();

        Result validationResult = await validator.ValidateAsync(model, cancellationToken);

        if (!validationResult.IsSuccess)
            return Result<PagedResult<UserDto>>.From(validationResult);

        int page = model.NormalizedPage;
        int pageSize = model.NormalizedPageSize;

        PagedList<UserGridRow> result = await userRepository.SearchInOrganizationAsync(organizationId,
            UserFilterParser.Build(model), model.SortBy, model.SortDirection, page, pageSize, cancellationToken);

        return new PagedResult<UserDto>
        {
            Items = result.Items.Select(UserMapper.ToDto).ToList(),
            TotalCount = result.TotalCount,
            Page = page,
            PageSize = pageSize
        };
    }
}
