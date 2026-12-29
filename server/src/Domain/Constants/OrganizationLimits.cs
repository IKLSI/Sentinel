namespace Sentinel.Domain.Constants;

public static class OrganizationLimits
{
    public const int MaxProjects = 500;
    public const int MaxRemediationsPerMonth = 30;
    public const int MaxAttachmentMegabytes = 500;
    public const long MaxAttachmentBytes = MaxAttachmentMegabytes * 1024L * 1024;
}
