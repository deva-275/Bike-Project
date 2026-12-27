# One container: builds the Angular site, builds the .NET API, and serves both.

# Stage 1: build the Angular website
FROM node:22 AS web
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npx ng build --configuration production

# Stage 2: build the .NET API
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS api
WORKDIR /src
COPY backend/ ./
RUN dotnet publish BikeShop.Api.csproj -c Release -o /app/publish

# Stage 3: small runtime image with both
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=api /app/publish .
COPY --from=web /src/frontend/dist/frontend/browser ./wwwroot
ENV ASPNETCORE_ENVIRONMENT=Production
ENTRYPOINT ["dotnet", "BikeShop.Api.dll"]
