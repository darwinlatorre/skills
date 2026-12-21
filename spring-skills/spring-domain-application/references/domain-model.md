# Domain Model

Reference: [Product.java](../assets/examples/Product.java), [InvalidProductException.java](../assets/examples/InvalidProductException.java).

## Shape

```java
@Getter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Product {
    @EqualsAndHashCode.Include
    private UUID id;
    private String sku;
    ...

    @Builder
    public Product(UUID id, String sku, String name, BigDecimal price) {
        this.id = validateId(id);
        this.sku = validateSku(sku);
        ...
    }

    public static Product create(String sku, String name, BigDecimal price) {
        return Product.builder().id(UUID.randomUUID()).sku(sku)...build();
    }
}
```

| Element | Rule |
| --- | --- |
| Class | Plain Java plus Lombok for everything without logic: `@Getter`, `@Builder`, `@EqualsAndHashCode`. No setters at all, so no `@Data` or `@Setter`; no `@NoArgsConstructor` so an invalid instance cannot exist. |
| Equality | Identity only: `onlyExplicitlyIncluded = true` and `@EqualsAndHashCode.Include` on `id`. |
| Construction paths | `create(...)` for new aggregates (generates the UUID); constructor or builder to rebuild an existing one (mappers). All paths run the same validators. |
| Validation order | Fixed and documented (ID, then SKU, name, price) so the first reported failure is deterministic. |
| Validators | `private static` methods that validate and return the normalized value (`validatePrice` returns `value.setScale(2)`). |
| Intention methods | `rename(name)`, `changePrice(price)`: validate before assigning. Handlers call these. |
| Setters | None. Mappers rebuild through the builder; tests and handlers use the constructor, `create(...)`, or intention methods. |

## Validation details

- Text: reject `null`, blank, or too long; count length with `codePointCount`, not `length()`, so emoji and surrogate pairs count as one character.
- Money: `BigDecimal` only. Reject `null`, negative, `>= limit`, or more than two decimals (`value.stripTrailingZeros().scale() > 2`). Store as `setScale(2)`. Define limits as constants (`PRICE_LIMIT = new BigDecimal("10000000000")`).
- Keep the limits in sync with the `Req` constraints (`@Size`, `@Digits(integer = 10, fraction = 2)`) and the database (`VARCHAR(64)`, `NUMERIC(12, 2)`).
- Messages state the allowed range in English: `"Price must be between 0 and 9999999999.99 with at most two decimal places"`.

## Domain exception

```java
@Getter
public final class InvalidProductException extends IllegalArgumentException {
    private final String field;

    public InvalidProductException(String field, String message) {
        super(message);
        this.field = field;
    }
}
```

- Extend `IllegalArgumentException`: an invariant violation is a bad argument.
- Carry the field name so an adapter can map it to a field error if needed.
- One per aggregate, in `domain/exception`.

## When a capability needs no domain

Skip `domain/` when the capability only exposes data owned elsewhere (for example `identity` reading the OIDC principal). Put its output record in `application/query/result`.
