namespace Sentinel.Domain.Constants;

public static class FrontendLinks
{
    public static string AcceptInvitation(string baseUrl, string token) => $"{baseUrl}/accept-invitation?token={token}";

    public static string Login(string baseUrl) => $"{baseUrl}/login";

    public static string ResetPassword(string baseUrl, string token) => $"{baseUrl}/reset-password?token={token}";

    public static string VerifyEmail(string baseUrl, string token) => $"{baseUrl}/verify-email?token={token}";

    public static string Project(string baseUrl, Guid projectId) => $"{baseUrl}/projects/{projectId}";
}
