using System.Globalization;
using BikeShop.Api.Dtos;
using BikeShop.Api.Models;

namespace BikeShop.Api.Services;

public class DashboardService(BikeService bikes)
{
    /// <summary>
    /// Purchases are counted by purchase date and sales by sale date, both within [from, to].
    /// Profit = sale price - (purchase price + extra cost) for the bikes sold in the range.
    /// </summary>
    public async Task<DashboardDto> GetAsync(DateTime? from, DateTime? to)
    {
        var all = await bikes.ListAsync(null, null, "purchase", null, null);

        var purchased = all.Where(b => DateRange.InRange(b.PurchaseDate, from, to)).ToList();
        var sold = all.Where(b => b.Sale is not null && DateRange.InRange(b.Sale.SaleDate, from, to)).ToList();
        var inStock = all.Where(b => b.Status == BikeStatus.InStock).ToList();

        var purchaseAmount = purchased.Sum(Cost);
        var revenue = sold.Sum(b => b.Sale!.SalePrice);
        var costOfSold = sold.Sum(Cost);
        var profit = revenue - costOfSold;

        var result = profit > 0 ? "PROFIT" : profit < 0 ? "LOSS" : "BREAK-EVEN";
        var margin = revenue == 0 ? 0 : Math.Round(profit / revenue * 100, 2);

        var models = sold
            .GroupBy(b => string.IsNullOrWhiteSpace(b.Model) ? b.Title : b.Model.Trim(), StringComparer.OrdinalIgnoreCase)
            .Select(g => new ModelStat(
                g.Key,
                g.Count(),
                g.Sum(b => b.Sale!.SalePrice),
                g.Sum(b => b.Sale!.SalePrice - Cost(b))))
            .OrderByDescending(m => m.UnitsSold)
            .ThenByDescending(m => m.Profit)
            .ToList();

        var boughtByMonth = purchased
            .GroupBy(b => Month(b.PurchaseDate))
            .ToDictionary(g => g.Key, g => (Count: g.Count(), Amount: g.Sum(Cost)));

        var soldByMonth = sold
            .GroupBy(b => Month(b.Sale!.SaleDate))
            .ToDictionary(g => g.Key, g => (Count: g.Count(), Revenue: g.Sum(b => b.Sale!.SalePrice), Profit: g.Sum(b => b.Sale!.SalePrice - Cost(b))));

        var monthly = boughtByMonth.Keys.Union(soldByMonth.Keys)
            .OrderBy(k => k)
            .Select(k =>
            {
                boughtByMonth.TryGetValue(k, out var bo);
                soldByMonth.TryGetValue(k, out var so);
                return new MonthStat(k, bo.Count, bo.Amount, so.Count, so.Revenue, so.Profit);
            })
            .ToList();

        return new DashboardDto(
            from,
            to,
            new PurchaseSummary(purchased.Count, purchaseAmount),
            new SalesSummary(sold.Count, revenue, costOfSold, profit),
            new CashFlow(revenue, purchaseAmount, revenue - purchaseAmount),
            new StockSummary(inStock.Count, inStock.Sum(Cost)),
            result,
            margin,
            models,
            monthly);
    }

    private static decimal Cost(Bike b) => b.PurchasePrice + b.ExtraCost;

    private static string Month(DateTime d) => d.ToString("yyyy-MM", CultureInfo.InvariantCulture);
}
