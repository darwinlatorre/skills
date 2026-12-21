# Controllers and DTOs

Reference: [ProductController.java](../assets/examples/ProductController.java).

## Controller

```java
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Products", description = "...")
@ProductOpenApiResponses.BadRequest
class ProductController {
    private final CreateProductUseCase createProduct;
    private final GetProductUseCase getProduct;

    @Operation(summary = "Create a product")
    @ProductOpenApiResponses.Created
    @ProductOpenApiResponses.DuplicateSku
    @PostMapping(version = "1")
    ResponseEntity<CreateProductRes> create(@Valid @RequestBody CreateProductReq request) {
        var id = createProduct.handle(request.toCommand());
        var location = ServletUriComponentsBuilder.fromCurrentRequestUri()
                .pathSegment(id.toString())
                .build()
                .toUri();
        return ResponseEntity.created(location).body(CreateProductRes.from(id));
    }
}
```

- Class and handler methods are package-private.
- One field per use case, named as the action (`createProduct`).
- Name path variables explicitly: `@PathVariable("id") UUID id`. A malformed UUID becomes `400` automatically.
- `Location` comes from `fromCurrentRequestUri()` so it is absolute and drops query parameters.
- Return the body type when the response is a plain `200`; Spring writes it with `200 OK`. Use `ResponseEntity` only to change the status (`201`, `204`) or add headers (`Location`).

```java
GetProductRes findById(@PathVariable("id") UUID id) {                       // 200: body only
    return GetProductRes.from(getProduct.handle(id));
}

ResponseEntity<Void> delete(@PathVariable("id") UUID id) {                  // 204: needs ResponseEntity
    deleteProduct.handle(id);
    return ResponseEntity.noContent().build();
}
```

## Endpoint contract

| Operation | Mapping | Success | Errors |
| --- | --- | --- | --- |
| Create | `POST /api/products` | `201`, `Location`, `{"id":"…"}` | `400`, `409` |
| Get | `GET /api/products/{id}` | `200` with the resource | `400`, `404` |
| List | `GET /api/products?page=0&size=20&…` | `200` with `{"items":[…],"page":0,"size":20,"hasNext":false}` | `400` |
| Replace | `PUT /api/products/{id}` | `204` | `400`, `404` |
| Delete | `DELETE /api/products/{id}` | `204` (soft delete) | `404` |

## Request records (`dto/req`)

```java
public record UpdateProductReq(
        @NotBlank
        @Size(max = 200)
        String name,
        @NotNull
        @PositiveOrZero
        @Digits(integer = 10, fraction = 2)
        BigDecimal price
) {
    public UpdateProductCommand toCommand(UUID id) {
        return new UpdateProductCommand(id, name, price);
    }
}
```

| Concern | Rule |
| --- | --- |
| Text | `@NotBlank` + `@Size(max = n)` matching the domain and column length |
| Money | `@NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2)` with `BigDecimal` |
| Conversion | `toCommand()` / `toCommand(id)` / `toQuery()` on the record; the controller never assembles application records by hand |
| Cross-field rules | `@AssertTrue(message = "...")` on a `public boolean is...Valid()` method, plus `@Schema(hidden = true)` so it is not documented as a property |

## List parameters

```java
PageRes<GetProductRes> list(@ParameterObject @Valid @ModelAttribute ListProductsReq request) {
    return PageRes.from(listProducts.handle(request.toQuery()), GetProductRes::from);
}
```

- Bind query parameters into a record with `@ModelAttribute`; `@ParameterObject` documents each field as a query parameter.
- Use boxed types (`Integer`) so absent parameters are `null`; apply defaults in `toQuery()` (`page` → `0`, `size` → `20`).
- Zero-based pages: `@Min(0) page`, `@Min(1) @Max(100) size`.
- Filters are optional and combined with AND before pagination. Document each filter's semantics with `@Schema(description, example)`: exact match, case-insensitive substring, inclusive ranges.
- Validate ranges (`minPrice <= maxPrice`) with `@AssertTrue`; an inverted range returns `400`.

## Response records (`dto/res`)

```java
public record GetProductRes(UUID id, String sku, String name, BigDecimal price) {
    public static GetProductRes from(ProductResult product) { ... }
}
```

- Expose only what the client needs. Creation returns only the ID.
- `from(...)` takes the application result, never a domain model or entity.
- Map pages with `PageRes.from(pageResult, GetProductRes::from)`.

## Page envelope

`PageRes<T>` lives in `shared/infrastructure/adapter/in/web/dto/res` and mirrors the application `PageResult<T>`:

```json
{ "items": [ { "id": "…", "sku": "…" } ], "page": 0, "size": 20, "hasNext": true }
```

- `page` and `size` echo the request after defaults are applied.
- `hasNext` tells the client whether to request `page + 1`; an empty page has `"items": []` and `"hasNext": false`.
- No `total`: computing it costs a `COUNT` query. Add it only when a client must show totals, as a new field.
