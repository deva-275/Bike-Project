namespace BikeShop.Api.Services;

public static class DateRange
{
    /// <summary>True when the date (day precision) falls between from and to, both inclusive.</summary>
    public static bool InRange(DateTime value, DateTime? from, DateTime? to)
    {
        if (from.HasValue && value.Date < from.Value.Date) return false;
        if (to.HasValue && value.Date > to.Value.Date) return false;
        return true;
    }
}
