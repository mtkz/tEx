FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Directory.Build.props ./
COPY Shared/Shared.csproj Shared/
COPY Identity/Identity.Api/Identity.Api.csproj Identity/Identity.Api/
RUN dotnet restore Identity/Identity.Api/Identity.Api.csproj
COPY Shared/ Shared/
COPY Identity/Identity.Api/ Identity/Identity.Api/
RUN dotnet publish Identity/Identity.Api/Identity.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.Identity.Api.dll"]
