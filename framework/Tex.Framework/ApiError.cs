using Microsoft.AspNetCore.Http;

namespace Tex.Framework;

/// <summary>Stable error shape the frontend can read.</summary>
public sealed record ApiError(string Code, string Message, IDictionary<string, string[]>? Fields = null);

public static class ApiResults
{
    public static IResult Error(int status, string code, string message, IDictionary<string, string[]>? fields = null) =>
        Results.Json(new ApiError(code, message, fields), statusCode: status);

    public static IResult BadRequest(string code, string message) => Error(400, code, message);
    public static IResult Unauthorized(string message = "Authentication is required") => Error(401, "unauthorized", message);
    public static IResult Forbidden(string message = "You do not have access to this resource") => Error(403, "forbidden", message);
    public static IResult NotFound(string message = "Resource not found") => Error(404, "not_found", message);
    public static IResult Conflict(string code, string message) => Error(409, code, message);
    public static IResult Validation(string message, IDictionary<string, string[]>? fields = null) => Error(400, "validation_failed", message, fields);
}
