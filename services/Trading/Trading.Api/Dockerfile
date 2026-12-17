FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY services/Directory.Build.props services/
COPY framework/Tex.Framework/Tex.Framework.csproj framework/Tex.Framework/
COPY services/Trading/Trading.Domain/Trading.Domain.csproj services/Trading/Trading.Domain/
COPY services/Trading/Trading.Application/Trading.Application.csproj services/Trading/Trading.Application/
COPY services/Trading/Trading.Infrastructure/Trading.Infrastructure.csproj services/Trading/Trading.Infrastructure/
COPY services/Trading/Trading.Api/Trading.Api.csproj services/Trading/Trading.Api/
RUN dotnet restore services/Trading/Trading.Api/Trading.Api.csproj
COPY framework/ framework/
COPY services/ services/
RUN dotnet publish services/Trading/Trading.Api/Trading.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.Trading.Api.dll"]
