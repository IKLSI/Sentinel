namespace Sentinel.Domain.Abstractions;

public record TeamsFact(string Label, string Value);

public record TeamsMessage(
    string Title,
    string Summary,
    IReadOnlyList<TeamsFact> Facts,
    IReadOnlyList<string> Lines,
    string LinkLabel,
    string LinkUrl);

public interface ITeamsNotifier
{
    Task<bool> SendAsync(string webhookUrl, TeamsMessage message, CancellationToken cancellationToken);
}
