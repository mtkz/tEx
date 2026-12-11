FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Directory.Build.props ./
COPY Shared/Shared.csproj Shared/
COPY Trading/Trading.Domain/Trading.Domain.csproj Trading/Trading.Domain/
COPY Trading/Trading.Application/Trading.Application.csproj Trading/Trading.Application/
COPY Trading/Trading.Infrastructure/Trading.Infrastructure.csproj Trading/Trading.Infrastructure/
COPY Trading/Trading.Api/Trading.Api.csproj Trading/Trading.Api/
RUN dotnet restore Trading/Trading.Api/Trading.Api.csproj
COPY Shared/ Shared/
COPY Trading/ Trading/
RUN dotnet publish Trading/Trading.Api/Trading.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.Trading.Api.dll"]
