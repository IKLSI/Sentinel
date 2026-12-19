using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Sentinel.API.Attributes;
using Sentinel.Infrastructure.Data;
using Sentinel.API.Options;

namespace Sentinel.API.Middleware;

public class DatabaseConnectionScopeMiddleware(RequestDelegate next, IOptions<DatabaseSettings> options)
{
    private readonly bool _enabled = options.Value.KeepConnectionOpenPerRequest;

    public async Task InvokeAsync(HttpContext context, SentinelContext dbContext)
    {
        if (!_enabled || !IsControllerEndpoint(context))
        {
            await next(context);
            return;
        }

        await dbContext.Database.OpenConnectionAsync(context.RequestAborted);

        try
        {
            await next(context);
        }
        finally
        {
            await dbContext.Database.CloseConnectionAsync();
        }
    }

    private static bool IsControllerEndpoint(HttpContext context) =>
        context.GetEndpoint()?.Metadata.GetMetadata<ControllerActionDescriptor>() is not null
        && context.GetEndpoint()?.Metadata.GetMetadata<SkipConnectionScopeAttribute>() is null;
}
