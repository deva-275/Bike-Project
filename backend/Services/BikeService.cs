using BikeShop.Api.Dtos;
using BikeShop.Api.Models;
using MongoDB.Driver;

namespace BikeShop.Api.Services;

public class BikeService(IMongoDatabase db)
{
    private IMongoCollection<Bike> Bikes => db.GetCollection<Bike>("bikes");
    private IMongoCollection<BikeImage> Images => db.GetCollection<BikeImage>("bike_images");

    /// <summary>
    /// dateBy = "purchase" filters by the date we bought the bike;
    /// dateBy = "sale" filters by the date it was sold.
    /// Filtering happens in memory, which is fine for a shop-sized inventory.
    /// </summary>
    public async Task<List<Bike>> ListAsync(DateTime? from, DateTime? to, string dateBy, BikeStatus? status, string? search)
    {
        var all = await Bikes.Find(FilterDefinition<Bike>.Empty).ToListAsync();
        IEnumerable<Bike> query = dateBy == "sale"
            ? all.Where(b => b.Sale is not null && DateRange.InRange(b.Sale.SaleDate, from, to))
            : all.Where(b => DateRange.InRange(b.PurchaseDate, from, to));

        if (status.HasValue)
            query = query.Where(b => b.Status == status.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(b =>
                Has(b.Title, term) || Has(b.Model, term) || Has(b.Color, term) ||
                (b.Sale is not null && Has(b.Sale.CustomerName, term)));
        }

        return query.OrderByDescending(b => b.PurchaseDate).ToList();
    }

    public async Task<Bike?> GetAsync(string id) =>
        await Bikes.Find(b => b.Id == id).FirstOrDefaultAsync();

    public async Task<Bike> CreateAsync(BikeRequest request)
    {
        var bike = new Bike { CreatedAt = DateTime.UtcNow };
        Apply(bike, request);
        await Bikes.InsertOneAsync(bike);
        return bike;
    }

    public async Task<Bike?> UpdateAsync(string id, BikeRequest request)
    {
        var bike = await GetAsync(id);
        if (bike is null) return null;

        Apply(bike, request);
        await Bikes.ReplaceOneAsync(b => b.Id == id, bike);
        return bike;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var bike = await GetAsync(id);
        if (bike is null) return false;

        if (bike.ImageId is not null)
            await Images.DeleteOneAsync(i => i.Id == bike.ImageId);

        await Bikes.DeleteOneAsync(b => b.Id == id);
        return true;
    }

    public async Task<Bike?> SellAsync(string id, SellRequest request)
    {
        var sale = new Sale
        {
            SaleDate = request.SaleDate,
            SalePrice = request.SalePrice,
            CustomerName = request.CustomerName.Trim(),
            CustomerPhone = request.CustomerPhone.Trim(),
            CustomerAddress = request.CustomerAddress.Trim()
        };

        var update = Builders<Bike>.Update
            .Set(b => b.Status, BikeStatus.Sold)
            .Set(b => b.Sale, sale);

        return await Bikes.FindOneAndUpdateAsync(
            b => b.Id == id,
            update,
            new FindOneAndUpdateOptions<Bike> { ReturnDocument = ReturnDocument.After });
    }

    /// <summary>Undo a sale (for mistakes).</summary>
    public async Task<Bike?> UnsellAsync(string id)
    {
        var update = Builders<Bike>.Update
            .Set(b => b.Status, BikeStatus.InStock)
            .Unset(b => b.Sale);

        return await Bikes.FindOneAndUpdateAsync(
            b => b.Id == id,
            update,
            new FindOneAndUpdateOptions<Bike> { ReturnDocument = ReturnDocument.After });
    }

    /// <summary>Stores the image and returns its id, or null if the bike does not exist.</summary>
    public async Task<string?> SetImageAsync(string bikeId, byte[] data, string contentType)
    {
        var bike = await GetAsync(bikeId);
        if (bike is null) return null;

        var image = new BikeImage { ContentType = contentType, Data = data };
        await Images.InsertOneAsync(image);
        await Bikes.UpdateOneAsync(b => b.Id == bikeId, Builders<Bike>.Update.Set(b => b.ImageId, image.Id));

        if (bike.ImageId is not null)
            await Images.DeleteOneAsync(i => i.Id == bike.ImageId);

        return image.Id;
    }

    public async Task<BikeImage?> GetImageAsync(string imageId) =>
        await Images.Find(i => i.Id == imageId).FirstOrDefaultAsync();

    private static void Apply(Bike bike, BikeRequest r)
    {
        bike.Title = r.Title.Trim();
        bike.Model = r.Model.Trim();
        bike.Description = r.Description.Trim();
        bike.Color = r.Color.Trim();
        bike.PurchaseDate = r.PurchaseDate;
        bike.BoughtFrom = r.BoughtFrom.Trim();
        bike.PurchasePrice = r.PurchasePrice;
        bike.ExtraCost = r.ExtraCost;
        bike.AskingPrice = r.AskingPrice;
    }

    private static bool Has(string? text, string term) =>
        text?.Contains(term, StringComparison.OrdinalIgnoreCase) == true;
}
