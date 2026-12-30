using Sentinel.Domain.Constants;
using Sentinel.Domain.Entities;
using Sentinel.Domain.TechHealth;

namespace Sentinel.Application.Remediation;

public static class RemediationMapper
{
    public static RemediationDto ToDto(VulnerabilityRemediation remediation)
    {
        bool isStale = RemediationRules.IsStale(remediation, DateTime.UtcNow);

        return new RemediationDto
        {
            Id = remediation.Id,
            Status = (isStale ? RemediationStatus.Failed : remediation.Status).ToString(),
            MergeRequestUrl = remediation.MergeRequestUrl,
            FailureCode = isStale ? ErrorCodes.RemediationTimedOut : remediation.FailureCode,
            CreatedAt = remediation.CreatedAt,
            UpdatedAt = remediation.UpdatedAt
        };
    }
}
