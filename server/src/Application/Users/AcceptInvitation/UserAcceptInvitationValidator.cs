using Sentinel.Application.Common;
using Sentinel.Domain.Constants;
using Sentinel.SharedKernel.Abstractions;

namespace Sentinel.Application.Users.AcceptInvitation;

public class UserAcceptInvitationValidator : IValidator
{
    public Task<Result> ValidateAsync(AcceptInvitationDto model, CancellationToken cancellationToken)
    {
        ValidationErrors errors = new ValidationErrors()
            .Required(nameof(model.Token), model.Token, ValidationCodes.TokenRequired)
            .MaxLength(nameof(model.Token), model.Token, 200)
            .Required(nameof(model.FirstName), model.FirstName, ValidationCodes.FirstNameRequired)
            .MaxLength(nameof(model.FirstName), model.FirstName, FieldLengths.PersonName)
            .Required(nameof(model.LastName), model.LastName, ValidationCodes.LastNameRequired)
            .MaxLength(nameof(model.LastName), model.LastName, FieldLengths.PersonName)
            .StrongPassword(nameof(model.Password), model.Password);

        return Task.FromResult(errors.ToResult());
    }
}
