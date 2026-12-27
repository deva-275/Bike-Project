using System.Text.Json.Serialization;
using BikeShop.Api.Infrastructure;
using BikeShop.Api.Services;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

var builder = WebApplication.CreateBuilder(args);

// Free hosts (Render, etc.) tell the app which port to use via PORT.
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.Configure<MongoSettings>(builder.Configuration.GetSection("Mongo"));

builder.Services.AddSingleton<IMongoDatabase>(sp =>
{
    var settings = sp.GetRequiredService<IOptions<MongoSettings>>().Value;
    if (string.IsNullOrWhiteSpace(settings.ConnectionString))
        throw new InvalidOperationException("Mongo:ConnectionString is not configured.");

    return new MongoClient(settings.ConnectionString).GetDatabase(settings.Database);
});

builder.Services.AddSingleton<BikeService>();
builder.Services.AddSingleton<DashboardService>();

builder.Services.AddControllers(options => options.Filters.Add<AdminKeyFilter>())
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseCors();

// Serves the Angular website (copied into wwwroot by the Dockerfile).
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapControllers();
// Any other address (for example /admin/bikes) returns the Angular app, so page refreshes work.
app.MapFallbackToFile("index.html");

app.Run();
