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
| List | `GET /api/products?page=0&size=20&sort=price,desc&…` | `200` with `{"content":[…],"page":{"size":20,"number":0,"totalElements":2,"totalPages":1}}` | `400` |
| Replace | `PUT /api/products/{id}`, with the `version` that was read | `204` | `400`, `404`, `409` |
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
        BigDecimal price,
        @NotNull
        Long version
) {
    public UpdateProductCommand toCommand(UUID id) {
        return new UpdateProductCommand(id, version, name, price);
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
PagedModel<GetProductRes> list(
        @ParameterObject @Valid @ModelAttribute ListProductsReq request,
        @ParameterObject @PageableDefault(size = 20, sort = "sku") Pageable pageable) {
    return new PagedModel<>(listProducts.handle(request.toQuery(pageable)).map(GetProductRes::from));
}
```

- Bind the filters into a record with `@ModelAttribute`; `@ParameterObject` documents each field as a query parameter.
- Take `page`, `size`, and `sort` from Spring's `Pageable`; set the defaults with `@PageableDefault` and the limit with `spring.data.web.pageable.max-page-size: 100`. Do not redeclare them in the record.
- Spring replaces an invalid page or size with the default and caps a large size. An unknown sort property returns `400` from the query record.
- Use boxed types so absent filters are `null`.
- Filters are optional and combined with AND before pagination. Document each filter's semantics with `@Schema(description, example)`: exact match, case-insensitive substring, inclusive ranges.
- Validate ranges (`minPrice <= maxPrice`) with `@AssertTrue`; an inverted range returns `400`.

## Response records (`dto/res`)

```java
public record GetProductRes(UUID id, String sku, String name, BigDecimal price, long version) {
    public static GetProductRes from(ProductResult product) { ... }
}
```

- Expose only what the client needs. Creation returns only the ID.
- Return `version` in every read, and require it in `PUT`. Use `@NotNull Long`, so a missing one is a `400` and not a silent `0`.
- `from(...)` takes the application result, never a domain model or entity.
- Map pages with `new PagedModel<>(page.map(GetProductRes::from))`.

## Page envelope

`org.springframework.data.web.PagedModel<T>` gives a stable JSON shape. Never return a `Page` directly or write an envelope:

```json
{
  "content": [ { "id": "…", "sku": "…" } ],
  "page": { "size": 20, "number": 0, "totalElements": 41, "totalPages": 3 }
}
```

- A page after the last one returns an empty `content` with the correct totals.
