using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi;

namespace Tex.Framework;

/// <summary>Shared Swagger/OpenAPI setup so every Tex service exposes the same UI.</summary>
public static class SwaggerSetup
{
    public static IServiceCollection AddTexSwagger(this IServiceCollection services, string title, string description)
    {
        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = title,
                Version = "v1",
                Description = description,
            });
        });
        return services;
    }

    public static WebApplication UseTexSwagger(this WebApplication app)
    {
        app.UseSwagger();
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/swagger/v1/swagger.json", "tEx API v1");
            options.RoutePrefix = "swagger";
            options.DocumentTitle = "tEx API";
        });
        return app;
    }
}
