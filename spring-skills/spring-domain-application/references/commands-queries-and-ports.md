# Commands, Queries, and Ports

## Slice layout

| Operation | Port (`port/in`) | Slice folder | Input | Output |
| --- | --- | --- | --- | --- |
| Create | `CreateProductUseCase` | `command/create/` | `CreateProductCommand` | `UUID` |
| Update | `UpdateProductUseCase` | `command/update/` | `UpdateProductCommand` (includes `id`) | `void` |
| Delete | `DeleteProductUseCase` | `command/delete/` | `UUID` | `void` |
| Get | `GetProductUseCase` | `query/get/` | `UUID` | `ProductResult` |
| List | `ListProductsUseCase` | `query/list/` | `ListProductsQuery` | `PageResult<ProductResult>` |

- Single-value inputs (an ID) need no record.
- Shared outputs live in `query/result/`; shared helpers for commands live in `command/{topic}/` (for example `command/logging/`).
- Input records may add convenience constructors: `ListProductsQuery(int page, int size)` delegates with `null` filters.

## Inbound port

```java
public interface CreateProductUseCase {
    UUID handle(CreateProductCommand command);
}
```

Always `handle`. No default methods, no Spring annotations.

## Outbound port

```java
public interface ProductRepositoryPort {
    /** @throws DuplicateProductSkuException if another product already reserves the SKU, even if deleted */
    void insert(Product product);
    Optional<Product> findById(UUID id);
    PageResult<Product> list(ListProductsQuery query);
    boolean update(Product product);
    boolean delete(UUID id);
}
```

| Rule | Reason |
| --- | --- |
| Speak domain types and application records only | Adapters translate; the core never sees JPA. |
| `insert` separate from `update` | Creation must fail on conflicts instead of silently merging. |
| `Optional` for lookups, `boolean` for update/delete | The handler turns "not there" into `{Noun}NotFoundException`. |
| Document thrown application exceptions in Javadoc | The adapter is responsible for translating infrastructure errors into them. |
| Default methods only for convenience overloads | `list(page, size)` delegates to `list(query)`. |

## Handlers

```java
@Component
@RequiredArgsConstructor
public class UpdateProductHandler implements UpdateProductUseCase {
    private final ProductRepositoryPort productRepositoryPort;

    @Override
    @Transactional
    public void handle(UpdateProductCommand command) {
        var product = productRepositoryPort.findById(command.id())
                .orElseThrow(() -> new ProductNotFoundException(command.id()));
        product.rename(command.name());
        product.changePrice(command.price());
        if (!productRepositoryPort.update(product)) {
            throw new ProductNotFoundException(command.id());
        }
        ProductWriteLog.updated(command.id());
    }
}
```

- `public class`, `@Component`, `@RequiredArgsConstructor`, `private final` port fields.
- Create: build with `Product.create(...)`, `insert`, log, return the ID.
- Update: load, apply intention methods (domain validation runs again), persist, treat `false` as not found (the row may have been deleted concurrently).
- Delete: `if (!port.delete(id)) throw new ProductNotFoundException(id);` — soft delete is the adapter's concern.
- Get: `findById(id).map(ProductResult::from).orElseThrow(...)`.
- List: `port.list(query).map(ProductResult::from)` keeps `page`, `size`, and `hasNext`.
- Paged reads use the shared `PageResult<T>` record (`shared/application/query/result`): `items`, `page`, `size`, `hasNext`, and `map(...)`.
- Use `IllegalStateException` only for states the framework guarantees cannot happen (for example, no signed-in user after the security chain).

## Transactions

| Situation | Owner |
| --- | --- |
| Single port call (insert, delete, read) | Adapter method (`@Transactional` there, or Spring Data's own) |
| Read-modify-write across several port calls | Handler method with `@Transactional` |
| Reads | No explicit transaction unless consistency across calls is required |

Never put `@Transactional` on controllers or on port interfaces.
