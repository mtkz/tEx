namespace Tex.User.Domain;

public sealed class Profile
{
    public Guid UserId { get; set; }
    public string Email { get; set; } = "";
    public string DisplayName { get; set; } = "";
    public string? Country { get; set; }
    public string Status { get; set; } = "active";
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public UserSettings? Settings { get; set; }
}

public sealed class UserSettings
{
    public Guid UserId { get; set; }
    public Profile? Profile { get; set; }
    public string Language { get; set; } = "en";
    public string Theme { get; set; } = "dark";
    public string TimeZone { get; set; } = "UTC";
    public bool NotificationsEnabled { get; set; } = true;
    public DateTimeOffset UpdatedAt { get; set; }
}
