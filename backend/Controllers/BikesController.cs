using BikeShop.Api.Dtos;
using BikeShop.Api.Models;
using BikeShop.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BikeShop.Api.Controllers;

[ApiController]
[Route("api/bikes")]
public class BikesController(BikeService bikes) : ControllerBase
{
    private static readonly string[] AllowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
    private const long MaxImageBytes = 3 * 1024 * 1024;

    [HttpGet]
    public async Task<ActionResult<List<Bike>>> List(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string dateBy = "purchase",
        [FromQuery] BikeStatus? status = null,
        [FromQuery] string? search = null)
    {
        return Ok(await bikes.ListAsync(from, to, dateBy, status, search));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Bike>> Get(string id)
    {
        var bike = await bikes.GetAsync(id);
        if (bike is null) return NotFound();
        return Ok(bike);
    }

    [HttpPost]
    public async Task<ActionResult<Bike>> Create([FromBody] BikeRequest request)
    {
        var bike = await bikes.CreateAsync(request);
        return CreatedAtAction(nameof(Get), new { id = bike.Id }, bike);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Bike>> Update(string id, [FromBody] BikeRequest request)
    {
        var bike = await bikes.UpdateAsync(id, request);
        if (bike is null) return NotFound();
        return Ok(bike);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        return await bikes.DeleteAsync(id) ? NoContent() : NotFound();
    }

    [HttpPost("{id}/sell")]
    public async Task<ActionResult<Bike>> Sell(string id, [FromBody] SellRequest request)
    {
        var bike = await bikes.SellAsync(id, request);
        if (bike is null) return NotFound();
        return Ok(bike);
    }

    [HttpDelete("{id}/sale")]
    public async Task<ActionResult<Bike>> Unsell(string id)
    {
        var bike = await bikes.UnsellAsync(id);
        if (bike is null) return NotFound();
        return Ok(bike);
    }

    [HttpPost("{id}/image")]
    [RequestSizeLimit(MaxImageBytes + 64 * 1024)]
    public async Task<IActionResult> UploadImage(string id, IFormFile file)
    {
        if (file.Length == 0 || file.Length > MaxImageBytes)
            return BadRequest("Image must be between 1 byte and 3 MB.");

        if (!AllowedImageTypes.Contains(file.ContentType))
            return BadRequest("Only JPG, PNG or WEBP images are allowed.");

        using var ms = new MemoryStream();
        await file.CopyToAsync(ms);

        var imageId = await bikes.SetImageAsync(id, ms.ToArray(), file.ContentType);
        if (imageId is null) return NotFound();

        return Ok(new { imageId, imageUrl = $"/api/images/{imageId}" });
    }
}
