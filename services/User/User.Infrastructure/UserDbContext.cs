using Microsoft.EntityFrameworkCore;
using Tex.User.Application;
using Tex.User.Domain;

namespace Tex.User.Infrastructure;

public sealed class UserDbContext(DbContextOptions<UserDbContext> options)
    : DbContext(options), IUserDbContext
{
    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<UserSettings> Settings => Set<UserSettings>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("usr");

        model.Entity<Profile>(entity =>
        {
            entity.ToTable("profiles");
            entity.HasKey(x => x.UserId);
            entity.Property(x => x.Email).HasMaxLength(320).IsRequired();
            entity.Property(x => x.DisplayName).HasMaxLength(64).IsRequired();
            entity.Property(x => x.Country).HasMaxLength(2);
            entity.Property(x => x.Status).HasMaxLength(32).IsRequired();
            entity.HasOne(x => x.Settings).WithOne(x => x.Profile).HasForeignKey<UserSettings>(x => x.UserId);
        });

        model.Entity<UserSettings>(entity =>
        {
            entity.ToTable("user_settings");
            entity.HasKey(x => x.UserId);
            entity.Property(x => x.Language).HasMaxLength(16).IsRequired();
            entity.Property(x => x.Theme).HasMaxLength(16).IsRequired();
            entity.Property(x => x.TimeZone).HasMaxLength(64).IsRequired();
        });
    }
}
