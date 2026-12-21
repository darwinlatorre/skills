# REST Examples

Package root `com.example.app.products.infrastructure.adapter.in.rest` unless noted.

| File | Location | Shows |
| --- | --- | --- |
| [ProductController.java](ProductController.java) | `rest` | Thin versioned controller, `Location`, status codes |
| [ProductOpenApiResponses.java](ProductOpenApiResponses.java) | `rest` | Standard composed `@ApiResponse` annotations |
| [CreateProductReq.java](CreateProductReq.java), [UpdateProductReq.java](UpdateProductReq.java) | `rest/dto/req` | Bean Validation and `toCommand` |
| [ListProductsReq.java](ListProductsReq.java) | `rest/dto/req` | Query parameters, defaults, cross-field `@AssertTrue` |
| [CreateProductRes.java](CreateProductRes.java), [GetProductRes.java](GetProductRes.java) | `rest/dto/res` | Response records with `from` |
| [OpenApiConfiguration.java](OpenApiConfiguration.java) | `com.example.app.shared.infrastructure.config` | API metadata bean |
| [PageRes.java](PageRes.java) | `com.example.app.shared.infrastructure.adapter.in.web.dto.res` | HTTP page envelope |
