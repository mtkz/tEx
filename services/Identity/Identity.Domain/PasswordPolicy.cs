namespace Tex.Identity.Domain;

public static class PasswordPolicy
{
    public const int MinLength = 10;
    public const int MaxLength = 128;

    /// <summary>Returns a message when the password is too weak.</summary>
    public static string? Check(string? password)
    {
        if (string.IsNullOrEmpty(password)) return "Password is required";
        if (password.Length < MinLength) return $"Password must have at least {MinLength} characters";
        if (password.Length > MaxLength) return $"Password must have at most {MaxLength} characters";
        if (!password.Any(char.IsLetter)) return "Password must contain a letter";
        if (!password.Any(char.IsDigit)) return "Password must contain a digit";
        return null;
    }

    public static bool IsValidEmail(string? email)
    {
        if (string.IsNullOrWhiteSpace(email) || email.Length > 320) return false;
        var at = email.IndexOf('@');
        if (at <= 0 || at == email.Length - 1) return false;
        if (email.Count(c => c == '@') != 1) return false;
        var domain = email[(at + 1)..];
        return domain.Contains('.') && !domain.StartsWith('.') && !domain.EndsWith('.') && !email.Any(char.IsWhiteSpace);
    }
}
