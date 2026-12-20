using Sentinel.Application.Common;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Tickets.Grid;

public class TicketGridValidator : IValidator
{
    public Task<Result> ValidateAsync(TicketGridModel model, CancellationToken cancellationToken) =>
        Task.FromResult(TicketFilterParser.Validate(model));
}
