FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY services/Directory.Build.props services/
COPY framework/Tex.Framework/Tex.Framework.csproj framework/Tex.Framework/
COPY services/User/User.Domain/User.Domain.csproj services/User/User.Domain/
COPY services/User/User.Application/User.Application.csproj services/User/User.Application/
COPY services/User/User.Infrastructure/User.Infrastructure.csproj services/User/User.Infrastructure/
COPY services/User/User.Api/User.Api.csproj services/User/User.Api/
RUN dotnet restore services/User/User.Api/User.Api.csproj
COPY framework/ framework/
COPY services/ services/
RUN dotnet publish services/User/User.Api/User.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Tex.User.Api.dll"]
