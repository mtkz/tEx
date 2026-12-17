using System.Globalization;
using System.Text.RegularExpressions;

namespace Tex.Framework;

/// <summary>Decimal helpers. Financial code never uses float or double.</summary>
public static partial class Money
{
    public const int Scale = 18;

    public static bool TryParse(string? raw, out decimal value)
    {
        value = 0m;
        if (string.IsNullOrWhiteSpace(raw)) return false;
        if (!DecimalPattern().IsMatch(raw.Trim())) return false;
        return decimal.TryParse(raw.Trim(), NumberStyles.AllowLeadingSign | NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out value);
    }

    public static bool TryParseStrict(string? raw, out decimal value)
    {
        if (!TryParse(raw, out value)) return false;
        if (value <= 0m) return false;
        return HasAtMostDecimals(value, Scale);
    }

    public static string Format(decimal value) => value.ToString("0.############################", CultureInfo.InvariantCulture);

    public static bool HasAtMostDecimals(decimal value, int decimals)
    {
        var scaled = value * Pow10(decimals);
        return decimal.Truncate(scaled) == scaled;
    }

    public static decimal Round(decimal value) => decimal.Round(value, Scale, MidpointRounding.ToZero);

    public static decimal Pow10(int exponent)
    {
        var result = 1m;
        for (var i = 0; i < exponent; i++) result *= 10m;
        return result;
    }

    [GeneratedRegex(@"^-?[0-9]+(\.[0-9]+)?$")]
    private static partial Regex DecimalPattern();
}
