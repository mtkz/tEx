using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Tex.Identity.Domain;

namespace Tex.Identity.Application;

/// <summary>The persistence surface the identity use cases need.</summary>
public interface IIdentityDbContext
{
    DbSet<UserAccount> Users { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    ChangeTracker ChangeTracker { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
