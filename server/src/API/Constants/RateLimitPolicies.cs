namespace Sentinel.API.Constants;

public static class RateLimitPolicies
{
    public const string Login = "login";
    public const string Refresh = "refresh";
    public const string PasswordReset = "password-reset";
    public const string ForgotPassword = "forgot-password";
    public const string VerifyEmail = "verify-email";
    public const string ResendVerification = "resend-verification";
    public const string Register = "register";
    public const string Invitation = "invitation";
    public const string InviteUser = "invite-user";
    public const string Scan = "scan";
    public const string PublicScan = "public-scan";
    public const string PublicBadge = "public-badge";
    public const string PublicRuntimeLifecycles = "public-runtime-lifecycles";
    public const string Export = "export";
    public const string AttachmentUpload = "attachment-upload";
    public const string DeploymentComparison = "deployment-comparison";
    public const string ProjectImport = "project-import";
    public const string RemediationStart = "remediation-start";
    public const string RemediationConfig = "remediation-config";
    public const string RemediationCompletion = "remediation-completion";
}
