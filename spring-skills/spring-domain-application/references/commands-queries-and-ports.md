# Commands, Queries, and Ports

## Slice layout

| Operation | Port (`port/in`) | Slice folder | Input | Output |
| --- | --- | --- | --- | --- |
| Create | `CreateProductUseCase` | `command/create/` | `CreateProductCommand` | `UUID` |
| Update | `UpdateProductUseCase` | `command/update/` | `UpdateProductCommand` (includes `id` and `version`) | `Void` |
| Delete | `DeleteProductUseCase` | `command/delete/` | `UUID` | `Void` |
| Get | `GetProductUseCase` | `query/get/` | `UUID` | `ProductResult` |
| List | `ListProductsUseCase` | `query/list/` | `ListProductsQuery` | `Page<ProductResult>` |

- Single-value inputs (an ID) need no record.
- Shared outputs live in `query/result/`; shared helpers for commands live in `command/{topic}/` (for example `command/logging/`).
- A list query carries the `Pageable` next to its filters and rejects sort properties outside its allow-list.

## Shared contracts

```java
public interface CommandHandler<C, R> {   // shared/application/cqrs
    R handle(C command);
}

public interface QueryHandler<Q, R> {
    R handle(Q query);
}
```

## Inbound port

```java
public interface CreateProductUseCase extends CommandHandler<CreateProductCommand, UUID> {
}
```

- Extend the contract with the concrete types; do not redeclare `handle`. No default methods, no Spring annotations.
- A command without a result uses `Void`, and its handler returns `null`.
- An operation without input (for example, the current user) keeps its own `handle()`; do not invent an empty record.

## Outbound port

```java
public interface ProductRepositoryPort {
    /** @throws DuplicateProductSkuException if another product already reserves the SKU, even if deleted */
    void insert(Product product);
    Optional<Product> findById(UUID id);
    Page<Product> list(ListProductsQuery query);
    /** @throws StaleProductVersionException if another request changed or deleted the product after it was read */
    void update(Product product);
    boolean delete(UUID id);
}
```

| Rule | Reason |
| --- | --- |
| Speak domain types, application records, and Spring Data `Page` | Adapters translate; the core never sees JPA. |
| `insert` separate from `update` | Creation must fail on conflicts instead of silently merging. |
| `Optional` for lookups, `boolean` for delete | The handler turns "not there" into `{Noun}NotFoundException`. |
| `update` returns nothing | The product was just read, so a failure means that someone else changed it. |
| Document thrown application exceptions in Javadoc | The adapter is responsible for translating infrastructure errors into them. |

## Handlers

```java
@Component
@RequiredArgsConstructor
public class UpdateProductHandler implements UpdateProductUseCase {
    private final ProductRepositoryPort productRepositoryPort;

    @Override
    @Transactional
    public Void handle(UpdateProductCommand command) {
        var product = productRepositoryPort.findById(command.id())
                .orElseThrow(() -> new ProductNotFoundException(command.id()));
        if (product.getVersion() != command.version()) {
            throw new StaleProductVersionException(command.id());
        }
        product.rename(command.name());
        product.changePrice(command.price());
        productRepositoryPort.update(product);
        ProductWriteLog.updated(command.id());
        return null;
    }
}
```

- `public class`, `@Component`, `@RequiredArgsConstructor`, `private final` port fields.
- Create: build with `Product.create(...)`, `insert`, log, return the ID.
- Update: load, compare the version the client read, apply intention methods (domain validation runs again), persist.
- Both checks are needed. The handler catches an old form; `@Version` catches two requests that read the same version and save at once. Both raise `Stale{Noun}VersionException`.
- Delete: `if (!port.delete(id)) throw new ProductNotFoundException(id);` — soft delete is the adapter's concern.
- Get: `findById(id).map(ProductResult::from).orElseThrow(...)`.
- List: `port.list(query).map(ProductResult::from)`; Spring's `Page.map` keeps the page data and the totals.
- Never write a page type or page arithmetic: Spring Data already provides `Pageable`, `Page`, and `PagedModel`.
- Use `IllegalStateException` only for states the framework guarantees cannot happen (for example, no signed-in user after the security chain).

## Transactions

| Situation | Owner |
| --- | --- |
| Single port call (insert, delete, read) | Adapter method (`@Transactional` there, or Spring Data's own) |
| Read-modify-write across several port calls | Handler method with `@Transactional` |
| Reads | No explicit transaction unless consistency across calls is required |

Never put `@Transactional` on controllers or on port interfaces.
