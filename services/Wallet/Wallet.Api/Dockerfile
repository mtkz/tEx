FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY services/Directory.Build.props services/
COPY framework/Tex.Framework/Tex.Framework.csproj framework/Tex.Framework/
COPY services/Wallet/Wallet.Domain/Wallet.Domain.csproj services/Wallet/Wallet.Domain/
COPY services/Wallet/Wallet.Application/Wallet.Application.csproj services/Wallet/Wallet.Application/
COPY services/Wallet/Wallet.Infrastructure/Wallet.Infrastructure.csproj services/Wallet/Wallet.Infrastructure/
COPY services/Wallet/Wallet.Api/Wallet.Api.csproj services/Wallet/Wallet.Api/
RUN dotnet restore services/Wallet/Wallet.Api/Wallet.Api.csproj
COPY framework/ framework/
COPY services/ services/
RUN dotnet publish services/Wallet/Wallet.Api/Wallet.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.Wallet.Api.dll"]
