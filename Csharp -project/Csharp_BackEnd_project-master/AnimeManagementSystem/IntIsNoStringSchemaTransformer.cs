using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace AnimeManagementSystem
{
    // MUHIIM: .NET 10's built-in OpenAPI generator wuxuu qoraa integer/double
    // parameters (sida {id} route-ka) sidan: "type": ["integer","string"] —
    // taasoo ah "union type" oo Swagger UI aan si sax ah u fahmin, sababtaas
    // darteed "Try it out" wuxuu had iyo jeer sheegayaa "Required field is
    // not provided" xitaa marka qiime la geliyo (backend-ku isaga si sax ah
    // ayuu u shaqeeyaa — dhibaatadu waa Swagger UI-ga oo kaliya). Kani waa
    // arrin la yaqaan oo ku jirta .NET 10 (fiiri:
    // https://github.com/dotnet/aspnetcore/issues/65243).
    //
    // Xalka: ka saar "string"-ka schema-yada int32/double leh, oo ka dhig
    // "integer"/"number" oo kaliya — sida uu ku talinayo:
    // https://svrooij.io/2025/12/19/openapi-dotnet-10-number-quirk/
    public class IntIsNoStringSchemaTransformer : IOpenApiSchemaTransformer
    {
        public Task TransformAsync(OpenApiSchema schema, OpenApiSchemaTransformerContext context, CancellationToken cancellationToken)
        {
            if (schema.Format == "int32" || schema.Format == "int64")
            {
                schema.Type = JsonSchemaType.Integer;
                schema.Pattern = null;
            }
            else if (schema.Format == "double" || schema.Format == "float" || schema.Format == "decimal")
            {
                schema.Type = JsonSchemaType.Number;
                schema.Pattern = null;
            }

            return Task.CompletedTask;
        }
    }
}
