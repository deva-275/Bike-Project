using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BikeShop.Api.Models;

public enum BikeStatus
{
    InStock,
    Sold
}

[BsonIgnoreExtraElements]
public class Bike
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    public string Title { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;

    // What we paid
    public DateTime PurchaseDate { get; set; }
    public string BoughtFrom { get; set; } = string.Empty;
    public decimal PurchasePrice { get; set; }
    public decimal ExtraCost { get; set; } // repairs, papers, transport

    // What we ask customers
    public decimal AskingPrice { get; set; }

    public string? ImageId { get; set; }

    [BsonRepresentation(BsonType.String)]
    public BikeStatus Status { get; set; } = BikeStatus.InStock;

    public Sale? Sale { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[BsonIgnoreExtraElements]
public class Sale
{
    public DateTime SaleDate { get; set; }
    public decimal SalePrice { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string CustomerAddress { get; set; } = string.Empty;
}
