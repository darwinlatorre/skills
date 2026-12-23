# REST Examples

Package root `com.example.app.products.infrastructure.adapter.in.rest` unless noted.

| File | Location | Shows |
| --- | --- | --- |
| [ProductController.java](ProductController.java) | `rest` | Thin versioned controller, `Location`, status codes, `PagedModel` |
| [ProductOpenApiResponses.java](ProductOpenApiResponses.java) | `rest` | Standard composed `@ApiResponse` annotations |
| [CreateProductReq.java](CreateProductReq.java), [UpdateProductReq.java](UpdateProductReq.java) | `rest/dto/req` | Bean Validation and `toCommand` |
| [ListProductsReq.java](ListProductsReq.java) | `rest/dto/req` | Filters and cross-field `@AssertTrue`; paging comes from `Pageable` |
| [CreateProductRes.java](CreateProductRes.java), [GetProductRes.java](GetProductRes.java) | `rest/dto/res` | Response records with `from` |
