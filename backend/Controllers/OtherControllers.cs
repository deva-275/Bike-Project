using BikeShop.Api.Dtos;
using BikeShop.Api.Infrastructure;
using BikeShop.Api.Models;
using BikeShop.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BikeShop.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    // The admin site calls this to check the key before showing admin pages.
    [HttpGet("verify")]
    public IActionResult Verify() => Ok(new { ok = true });
}

[ApiController]
[Route("api/dashboard")]
public class DashboardController(DashboardService dashboard) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<DashboardDto>> Get([FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        return Ok(await dashboard.GetAsync(from, to));
    }
}

[ApiController]
[Route("api/images")]
[SkipAdminKey]
public class ImagesController(BikeService bikes) : ControllerBase
{
    [HttpGet("{id}")]
    public async Task<IActionResult> Get(string id)
    {
        var image = await bikes.GetImageAsync(id);
        if (image is null) return NotFound();

        Response.Headers["Cache-Control"] = "public, max-age=86400";
        return File(image.Data, image.ContentType);
    }
}

// Public customer-facing catalog. Only shows bikes in stock, and never shows cost or profit.
[ApiController]
[Route("api/public")]
[SkipAdminKey]
public class PublicController(BikeService bikes) : ControllerBase
{
    [HttpGet("bikes")]
    public async Task<ActionResult<List<PublicBikeDto>>> AvailableBikes()
    {
        var inStock = await bikes.ListAsync(null, null, "purchase", BikeStatus.InStock, null);

        var result = inStock.Select(b => new PublicBikeDto(
            b.Id,
            b.Title,
            b.Model,
            b.Description,
            b.Color,
            b.AskingPrice,
            b.ImageId is null ? null : $"/api/images/{b.ImageId}"))
            .ToList();

        return Ok(result);
    }
}
