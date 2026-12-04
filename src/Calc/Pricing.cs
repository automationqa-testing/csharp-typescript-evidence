namespace Calc;

public enum Category { Food, Books, Electronics, Other }

public record LineItem(string Sku, int Qty, decimal UnitPrice, Category Category);

public static class Pricing
{
    // EVIDENCE CX-1: high cyclomatic complexity (about 12 decision points).
    // EVIDENCE COV-1: the Electronics + coupon branch is never exercised by the tests.
    public static decimal DiscountRate(LineItem item, bool member, string? coupon = null)
    {
        decimal rate = 0m;
        if (item.Qty <= 0)
        {
            return 0m;
        }
        if (member)
        {
            rate += 0.05m;
        }
        if (item.Category == Category.Food)
        {
            rate += item.Qty > 10 ? 0.10m : 0.02m;
        }
        else if (item.Category == Category.Books)
        {
            rate += 0.04m;
        }
        else if (item.Category == Category.Electronics)
        {
            if (coupon != null && coupon.StartsWith("TECH"))
            {
                rate += 0.15m;
            }
            else
            {
                rate += 0.01m;
            }
        }
        if (item.UnitPrice > 500m && member)
        {
            rate += 0.03m;
        }
        if (rate > 0.30m)
        {
            rate = 0.30m;
        }
        return rate;
    }

    public static decimal LineTotal(LineItem item, bool member, string? coupon = null)
    {
        var gross = item.Qty * item.UnitPrice;
        return Math.Round(gross * (1 - DiscountRate(item, member, coupon)), 2);
    }

    public static decimal OrderTotal(IEnumerable<LineItem> items, bool member) =>
        items.Sum(i => LineTotal(i, member));

    public static int LoyaltyPoints(decimal total, bool member)
    {
        if (total <= 0m)
        {
            return 0;
        }
        var points = (int)(total / 10m);
        return member ? points * 2 : points;
    }
}
