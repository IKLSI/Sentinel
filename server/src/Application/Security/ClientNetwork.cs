using System.Net;
using System.Net.Sockets;

namespace Sentinel.Application.Security;

public static class ClientNetwork
{
    private const string UnknownNetwork = "unknown";
    private const int Ipv6NetworkBytes = 8;

    public static string KeyOf(string? address)
    {
        if (!IPAddress.TryParse(address, out IPAddress? parsed)) return UnknownNetwork;
        if (parsed.IsIPv4MappedToIPv6) return parsed.MapToIPv4().ToString();
        if (parsed.AddressFamily != AddressFamily.InterNetworkV6) return parsed.ToString();

        byte[] bytes = parsed.GetAddressBytes();
        Array.Clear(bytes, Ipv6NetworkBytes, bytes.Length - Ipv6NetworkBytes);

        return $"{new IPAddress(bytes)}/{Ipv6NetworkBytes * 8}";
    }
}
