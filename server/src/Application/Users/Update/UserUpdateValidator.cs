using Sentinel.Application.Common;
using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.Update;

public class UserUpdateValidator : IValidator
{
    public Task<Result> ValidateAsync(UpdateUserDto model, CancellationToken cancellationToken)
    {
        ValidationErrors errors = new ValidationErrors()
            .MaxLength(nameof(model.FirstName), model.FirstName, FieldLengths.PersonName)
            .MaxLength(nameof(model.LastName), model.LastName, FieldLengths.PersonName)
            .ParsableEnum<UserRole>(nameof(model.Role), model.Role, ValidationCodes.RoleInvalid)
            .ParsableEnum<UserAccessStatus>(nameof(model.AccessStatus), model.AccessStatus,
                ValidationCodes.AccessStatusInvalid);

        return Task.FromResult(errors.ToResult());
    }
}
