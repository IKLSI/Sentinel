using Sentinel.API.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Sentinel.API.Attributes;
using Sentinel.Application.Users.AcceptInvitation;
using Sentinel.Application.Users.DeleteAccount;
using Sentinel.Application.Users.ExportData;
using Sentinel.Application.Users.Grid;
using Sentinel.Application.Users.Invite;
using Sentinel.Application.Users.ListSessions;
using Sentinel.Application.Users.Options;
using Sentinel.Application.Users.RevokeOtherSessions;
using Sentinel.Application.Users.RevokeSession;
using Sentinel.Application.Users.Update;
using Sentinel.Application.Users.UpdatePreferences;
using Sentinel.Application.Users.UpdateProfile;
using Sentinel.Domain.Entities;
using Sentinel.Application.Common.Contracts;
using Sentinel.Application.Users;

namespace Sentinel.API.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : BaseController
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<UserDto>>> GetUsers(
        [FromQuery] UserGridModel query,
        [FromServices] UserGridService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(query, cancellationToken));

    [HttpGet("options")]
    public async Task<ActionResult<List<UserOptionDto>>> GetUserOptions(
        [FromServices] UserOptionListService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(cancellationToken));

    [HttpPost]
    [AuthorizeRoles(UserRole.Admin)]
    [EnableRateLimiting(RateLimitPolicies.InviteUser)]
    public async Task<ActionResult<ApiMessageResponse>> InviteUser(
        [FromBody] CreateUserDto dto,
        [FromServices] UserInviteService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(dto, cancellationToken));

    [HttpPost("accept-invitation")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Invitation)]
    public async Task<ActionResult<ApiMessageResponse>> AcceptInvitation(
        [FromBody] AcceptInvitationDto dto,
        [FromServices] UserAcceptInvitationService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(dto, cancellationToken));

    [HttpPut("{id:guid}")]
    [AuthorizeRoles(UserRole.Admin)]
    public async Task<ActionResult<UserDto>> UpdateUser(
        Guid id,
        [FromBody] UpdateUserDto dto,
        [FromServices] UserUpdateService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(id, dto, cancellationToken));

    [HttpPatch("me/preferences")]
    public async Task<IActionResult> UpdatePreferences(
        [FromBody] UpdatePreferencesDto dto,
        [FromServices] UserUpdatePreferencesService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(dto, cancellationToken));

    [HttpPatch("me")]
    public async Task<ActionResult<UserDto>> UpdateMyProfile(
        [FromBody] UpdateMyProfileDto dto,
        [FromServices] UserUpdateProfileService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(dto, cancellationToken));

    [HttpGet("me/export")]
    [EnableRateLimiting(RateLimitPolicies.Export)]
    public async Task<IActionResult> ExportMyData(
        [FromServices] UserExportDataService service,
        CancellationToken cancellationToken) =>
        ToFileResult(await service.ExecuteAsync(cancellationToken));

    [HttpGet("me/sessions")]
    public async Task<ActionResult<List<UserSessionDto>>> GetMySessions(
        [FromServices] UserSessionListService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(cancellationToken));

    [HttpDelete("me/sessions/{id:guid}")]
    public async Task<IActionResult> RevokeMySession(
        Guid id,
        [FromServices] UserSessionRevokeService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(id, cancellationToken));

    [HttpDelete("me/sessions/others")]
    public async Task<IActionResult> RevokeMyOtherSessions(
        [FromServices] UserOtherSessionsRevokeService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(cancellationToken));

    [HttpDelete("me")]
    public async Task<IActionResult> DeleteMyAccount(
        [FromBody] DeleteAccountDto dto,
        [FromServices] UserDeleteAccountService service,
        CancellationToken cancellationToken) =>
        ToActionResult(await service.ExecuteAsync(dto, cancellationToken));
}
