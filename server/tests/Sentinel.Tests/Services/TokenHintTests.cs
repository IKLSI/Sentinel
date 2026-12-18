using FluentAssertions;
using Sentinel.Application.Settings.GetIntegrations;

namespace Sentinel.Tests.Services;

public class TokenHintTests
{
    [Fact]
    public void Of_JetonComplet_RenvoieLesQuatreDerniersCaracteres()
    {
        TokenHint.Of("ghp_abcdefghijklmnop1234").Should().Be("1234");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("court-123")]
    public void Of_JetonAbsentOuTropCourt_NeRevelerien(string? token)
    {
        TokenHint.Of(token).Should().BeNull();
    }
}
