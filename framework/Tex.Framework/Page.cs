using Microsoft.AspNetCore.Http;

namespace Tex.Framework;

public sealed record PageResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, long Total, int TotalPages);

public static class Paging
{
    public const int DefaultPageSize = 25;
    public const int MaxPageSize = 100;

    public static (int Page, int PageSize, int Skip) Read(HttpRequest request)
    {
        var page = ReadInt(request.Query["page"], 1, 1, 100000);
        var size = ReadInt(request.Query["pageSize"], DefaultPageSize, 1, MaxPageSize);
        return (page, size, (page - 1) * size);
    }

    public static PageResult<T> Build<T>(IReadOnlyList<T> items, int page, int pageSize, long total) =>
        new(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize));

    private static int ReadInt(string? raw, int fallback, int min, int max)
    {
        if (!int.TryParse(raw, out var value)) return fallback;
        return Math.Clamp(value, min, max);
    }
}
