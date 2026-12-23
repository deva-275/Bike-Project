using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BikeShop.Api.Models;

// Images are stored in MongoDB itself, so they survive free-hosting restarts
// (free hosts usually have no permanent disk).
[BsonIgnoreExtraElements]
public class BikeImage
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    public string ContentType { get; set; } = string.Empty;
    public byte[] Data { get; set; } = [];
}
