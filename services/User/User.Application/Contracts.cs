using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Tex.User.Domain;

namespace Tex.User.Application;

/// <summary>The persistence surface the profile use cases need.</summary>
public interface IUserDbContext
{
    DbSet<Profile> Profiles { get; }
    DbSet<UserSettings> Settings { get; }
    ChangeTracker ChangeTracker { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

/// <summary>A profile rule was broken; the API maps it to a response.</summary>
public sealed class UserException(int status, string code, string message, IDictionary<string, string[]>? fields = null)
    : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
    public IDictionary<string, string[]>? Fields { get; } = fields;
}

public sealed record UpdateProfileRequest(string? DisplayName, string? Country);

public sealed record UpdateSettingsRequest(string? Language, string? Theme, string? TimeZone, bool? NotificationsEnabled);
