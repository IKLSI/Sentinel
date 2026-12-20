using Sentinel.Application.Common;
using Sentinel.Domain.Constants;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.UpdateProfile;

public class UserUpdateProfileValidator : IValidator
{
    public Task<Result> ValidateAsync(UpdateMyProfileDto model, CancellationToken cancellationToken)
    {
        ValidationErrors errors = new ValidationErrors()
            .MaxLength(nameof(model.FirstName), model.FirstName, FieldLengths.PersonName)
            .MaxLength(nameof(model.LastName), model.LastName, FieldLengths.PersonName);

        return Task.FromResult(errors.ToResult());
    }
}
