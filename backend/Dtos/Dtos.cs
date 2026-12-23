using System.ComponentModel.DataAnnotations;

namespace BikeShop.Api.Dtos;

public class BikeRequest
{
    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(200)]
    public string Model { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(50)]
    public string Color { get; set; } = string.Empty;

    [Required]
    public DateTime PurchaseDate { get; set; }

    [MaxLength(200)]
    public string BoughtFrom { get; set; } = string.Empty;

    [Range(0, 100_000_000)]
    public decimal PurchasePrice { get; set; }

    [Range(0, 100_000_000)]
    public decimal ExtraCost { get; set; }

    [Range(0, 100_000_000)]
    public decimal AskingPrice { get; set; }
}

public class SellRequest
{
    [Required]
    public DateTime SaleDate { get; set; }

    [Range(0, 100_000_000)]
    public decimal SalePrice { get; set; }

    [Required, MaxLength(200)]
    public string CustomerName { get; set; } = string.Empty;

    [MaxLength(30)]
    public string CustomerPhone { get; set; } = string.Empty;

    [MaxLength(500)]
    public string CustomerAddress { get; set; } = string.Empty;
}

// Public catalog view: no cost or profit information.
public record PublicBikeDto(
    string Id,
    string Title,
    string Model,
    string Description,
    string Color,
    decimal AskingPrice,
    string? ImageUrl);
