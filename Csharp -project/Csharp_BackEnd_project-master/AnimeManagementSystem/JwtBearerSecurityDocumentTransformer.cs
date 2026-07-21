using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace AnimeManagementSystem
{
    // MUHIIM: kani wuxuu ku daraa "Authorize" button-ka bogga /swagger si aad
    // token-ka JWT (soo baxa POST /api/auth/login) ugu geli karto — haddii
    // kale endpoints-ka [Authorize] leh had iyo jeer waxay ku celin doonaan
    // 401, xitaa haddii xogtu sax tahay.
    //
    // Waxaan isticmaalnaa built-in OpenAPI (Microsoft.AspNetCore.OpenApi) +
    // Swashbuckle.AspNetCore.SwaggerUI (UI oo kaliya) halkii aan isticmaali
    // lahayn Swashbuckle.AspNetCore (SwaggerGen) oo isku khilaafay version-ka
    // Microsoft.OpenApi ee la keenay (sababtii CS0234 "Models does not
    // exist" ee horey ku dhacday).
    public sealed class JwtBearerSecurityDocumentTransformer : IOpenApiDocumentTransformer
    {
        private const string SecuritySchemeId = JwtBearerDefaults.AuthenticationScheme;

        public Task TransformAsync(
            OpenApiDocument document,
            OpenApiDocumentTransformerContext context,
            CancellationToken cancellationToken)
        {
            document.Components ??= new OpenApiComponents();
            document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
            document.Components.SecuritySchemes[SecuritySchemeId] = new OpenApiSecurityScheme
            {
                BearerFormat = "JWT",
                Name = "Authorization",
                In = ParameterLocation.Header,
                Type = SecuritySchemeType.Http,
                Scheme = JwtBearerDefaults.AuthenticationScheme,
                Description = "Ku dar token-ka JWT oo kaliya (halka token-ka lagu geliyo) — tusaale: eyJhbGciOi... Swagger-ku 'Bearer ' ayuu iskiis ku darayaa."
            };

            document.Security ??= new List<OpenApiSecurityRequirement>();
            document.Security.Add(new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference(SecuritySchemeId, document, null)] = new List<string>()
            });

            return Task.CompletedTask;
        }
    }
}
