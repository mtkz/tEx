FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY services/Directory.Build.props services/
COPY framework/Tex.Framework/Tex.Framework.csproj framework/Tex.Framework/
COPY services/Identity/Identity.Domain/Identity.Domain.csproj services/Identity/Identity.Domain/
COPY services/Identity/Identity.Application/Identity.Application.csproj services/Identity/Identity.Application/
COPY services/Identity/Identity.Infrastructure/Identity.Infrastructure.csproj services/Identity/Identity.Infrastructure/
COPY services/Identity/Identity.Api/Identity.Api.csproj services/Identity/Identity.Api/
RUN dotnet restore services/Identity/Identity.Api/Identity.Api.csproj
COPY framework/ framework/
COPY services/ services/
RUN dotnet publish services/Identity/Identity.Api/Identity.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.Identity.Api.dll"]
