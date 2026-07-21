using AnimeManagementSystem;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Swashbuckle.AspNetCore.SwaggerUI;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// === OpenAPI + Swagger UI ===
// MUHIIM: waxaan isticmaalnaa built-in OpenAPI generator-ka .NET-ka
// (Microsoft.AspNetCore.OpenApi) + Swashbuckle.AspNetCore.SwaggerUI (UI oo
// kaliya) — MA isticmaaleyno Swashbuckle.AspNetCore (SwaggerGen), sababtoo
// ah taasi waxay keentaa isku khilaaf version ah oo la yimaada nooca
// Microsoft.OpenApi (CS0234 "Models does not exist"). JwtBearerSecurityDocumentTransformer
// (fiiri faylka la mid ah) ayaa ku daraya "Authorize" button-ka JWT.
builder.Services.AddOpenApi("v1", options =>
{
    options.AddDocumentTransformer<JwtBearerSecurityDocumentTransformer>();

    // Xalka caabuqa "Required field is not provided" ee Swagger UI-ga
    // (fiiri comment-ka faylka IntIsNoStringSchemaTransformer.cs).
    options.AddSchemaTransformer<IntIsNoStringSchemaTransformer>();
});

// Ilaalin dheeraad ah (isla arrintaas): System.Text.Json-ka ha ku qasbin in
// numbers-ku noqdaan "string ama number" — sax kaliya "number" ha ahaadeen.
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.NumberHandling = System.Text.Json.Serialization.JsonNumberHandling.Strict;
});

// === CORS: u oggolow React dev server-ka (localhost:3000) inuu API-ga wicito ===
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// === JWT Authentication: waxaa loo isticmaalaa AuthController (login) +
// [Authorize]/[Authorize(Roles="Admin")] ee controllers-ka kale. ===
var jwtSection = builder.Configuration.GetSection("Jwt");
var jwtKey = jwtSection["Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSection["Issuer"],
            ValidAudience = jwtSection["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // /openapi/v1.json = OpenAPI JSON document (built-in generator)
    app.MapOpenApi();

    // /swagger = Swagger UI, ka soo akhrisa /openapi/v1.json
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "AnimeManagementSystem v1");
        // EnablePersistAuthorization: token-ka Authorize-ka lagu geliyo wuu
        // sii jirayaa xitaa haddii bogga la refresh-gareeyo.
        options.EnablePersistAuthorization();
    });
}

app.UseHttpsRedirection();

// Muhiim: waa in CORS la geliyaa ka hor UseAuthentication/UseAuthorization
app.UseCors("AllowReactApp");

// MUHIIM: UseAuthentication waa in ka horeeya UseAuthorization — haddii kale
// [Authorize] ma aqoonsan doono token-ka JWT ee la keenay.
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
