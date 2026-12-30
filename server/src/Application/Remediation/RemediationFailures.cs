using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Remediation;

public static class RemediationFailures
{
    public static string NothingToDo(RemediationKind kind) => kind == RemediationKind.Libraries
        ? ErrorCodes.RemediationNoLibraryUpdate
        : ErrorCodes.RemediationNotEligible;
}
