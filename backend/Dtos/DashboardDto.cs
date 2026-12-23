namespace BikeShop.Api.Dtos;

public record PurchaseSummary(int Count, decimal Amount);

public record SalesSummary(int Count, decimal Revenue, decimal CostOfSold, decimal Profit);

public record CashFlow(decimal MoneyIn, decimal MoneyOut, decimal Net);

public record StockSummary(int Count, decimal Value);

public record ModelStat(string Model, int UnitsSold, decimal Revenue, decimal Profit);

public record MonthStat(
    string Month,
    int Bought,
    decimal Invested,
    int Sold,
    decimal Revenue,
    decimal Profit);

public record DashboardDto(
    DateTime? From,
    DateTime? To,
    PurchaseSummary Purchases,
    SalesSummary Sales,
    CashFlow Cash,
    StockSummary Stock,
    string Result,
    decimal ProfitMarginPercent,
    List<ModelStat> BestSellingModels,
    List<MonthStat> Monthly);
