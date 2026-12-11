FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Directory.Build.props ./
COPY Shared/Shared.csproj Shared/
COPY Wallet/Wallet.Domain/Wallet.Domain.csproj Wallet/Wallet.Domain/
COPY Wallet/Wallet.Application/Wallet.Application.csproj Wallet/Wallet.Application/
COPY Wallet/Wallet.Infrastructure/Wallet.Infrastructure.csproj Wallet/Wallet.Infrastructure/
COPY Wallet/Wallet.Api/Wallet.Api.csproj Wallet/Wallet.Api/
RUN dotnet restore Wallet/Wallet.Api/Wallet.Api.csproj
COPY Shared/ Shared/
COPY Wallet/ Wallet/
RUN dotnet publish Wallet/Wallet.Api/Wallet.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.Wallet.Api.dll"]
