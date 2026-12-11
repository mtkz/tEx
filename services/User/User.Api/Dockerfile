FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Directory.Build.props ./
COPY Shared/Shared.csproj Shared/
COPY User/User.Domain/User.Domain.csproj User/User.Domain/
COPY User/User.Application/User.Application.csproj User/User.Application/
COPY User/User.Infrastructure/User.Infrastructure.csproj User/User.Infrastructure/
COPY User/User.Api/User.Api.csproj User/User.Api/
RUN dotnet restore User/User.Api/User.Api.csproj
COPY Shared/ Shared/
COPY User/ User/
RUN dotnet publish User/User.Api/User.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.User.Api.dll"]
