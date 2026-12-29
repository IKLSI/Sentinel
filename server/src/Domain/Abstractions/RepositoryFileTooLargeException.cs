namespace Sentinel.Domain.Abstractions;

public sealed class RepositoryFileTooLargeException(string url, long maxBytes)
    : Exception($"File {url} exceeds the {maxBytes} bytes limit");
