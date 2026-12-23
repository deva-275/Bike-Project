using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace BikeShop.Api.Infrastructure;

/// <summary>Marks an endpoint as public (no admin key needed).</summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class SkipAdminKeyAttribute : Attribute
{
}

/// <summary>
/// Every endpoint requires the X-Admin-Key header unless marked [SkipAdminKey].
/// Keeps profit/cost data private from customers.
/// </summary>
public class AdminKeyFilter(IConfiguration config) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        if (context.ActionDescriptor.EndpointMetadata.OfType<SkipAdminKeyAttribute>().Any())
        {
            await next();
            return;
        }

        var expected = config["AdminKey"];
        var provided = context.HttpContext.Request.Headers["X-Admin-Key"].ToString();

        // Refuse to run with the placeholder value from appsettings.json.
        var valid = !string.IsNullOrEmpty(expected)
                    && !expected.StartsWith("CHANGE-ME", StringComparison.Ordinal)
                    && CryptographicOperations.FixedTimeEquals(
                        Encoding.UTF8.GetBytes(provided),
                        Encoding.UTF8.GetBytes(expected));

        if (!valid)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        await next();
    }
}

public class MongoSettings
{
    public string ConnectionString { get; set; } = string.Empty;
    public string Database { get; set; } = "bikeshop";
}
