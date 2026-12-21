# JPA Adapters

## Entity

```java
@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProductJpaEntity implements Persistable<UUID> {
    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String sku;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Setter(AccessLevel.NONE)
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Version
    @Setter(AccessLevel.NONE)
    @Column(nullable = false)
    private Long version;

    @Setter(AccessLevel.NONE)
    @Column(nullable = false)
    private boolean deleted;

    @Builder
    public ProductJpaEntity(UUID id, String sku, String name, BigDecimal price) { ... }

    @Override
    public boolean isNew() {
        return version == null;
    }

    void markDeleted() {
        deleted = true;
    }
}
```

| Rule | Reason |
| --- | --- |
| `@NoArgsConstructor(access = PROTECTED)` | JPA needs it; application code must not use it. |
| `@Builder` only on a constructor with client-owned fields | `createdAt`, `version`, `deleted` cannot be set from outside. |
| `@Id UUID` without `@GeneratedValue` | The domain generates the ID. |
| `Persistable.isNew()` via `version == null` | With an assigned ID, Spring Data would otherwise `merge` (extra `SELECT`) instead of `persist`. |
| `@Version Long` | Hibernate increments it; a stale update fails instead of overwriting newer data. Existing rows get an initial version from the migration. |
| `@CreationTimestamp` + `updatable = false` | Hibernate sets it on insert; updates never write it. |
| Package-private `markDeleted()` | Only the adapter in the same package can soft-delete. |
| `@Column` mirrors the migration | Lengths, `precision`/`scale`, `nullable`, `unique` document the schema. |
| `Instant` ↔ `TIMESTAMP WITH TIME ZONE`, `BigDecimal` ↔ `NUMERIC(p, s)` | Avoid time zone and rounding drift. |

## Mapper

```java
@Component
final class ProductPersistenceMapper {
    Product toDomain(ProductJpaEntity entity) {
        if (entity == null) return null;
        return Product.builder().id(entity.getId())...build();
    }

    ProductJpaEntity toJpaEntity(Product product) {
        if (product == null) return null;
        return ProductJpaEntity.builder().id(product.getId())...build();
    }
}
```

- Package-private, `final`, `@Component`, injected into the adapter.
- `toDomain` goes through the domain builder, so stored data is re-validated.
- Never map `createdAt`, `version`, or `deleted`; they belong to persistence.
- Both methods return `null` for `null` input.

## Adapter

```java
@Repository
@RequiredArgsConstructor
public class ProductPersistenceAdapter implements ProductRepositoryPort {
    private final ProductJpaRepository productJpaRepository;
    private final ProductPersistenceMapper mapper;

    @Override
    public Optional<Product> findById(UUID id) {
        return findActiveEntity(id).map(mapper::toDomain);
    }

    @Override
    @Transactional
    public boolean update(Product product) {
        var existing = findActiveEntity(product.getId());
        if (existing.isEmpty()) return false;
        var entity = existing.orElseThrow();
        entity.setName(product.getName());
        entity.setPrice(product.getPrice());
        return true;                       // dirty checking writes on commit
    }

    @Override
    @Transactional
    public boolean delete(UUID id) {
        var existing = findActiveEntity(id);
        if (existing.isEmpty()) return false;
        existing.orElseThrow().markDeleted();
        return true;
    }

    private Optional<ProductJpaEntity> findActiveEntity(UUID id) {
        return productJpaRepository.findById(id).filter(entity -> !entity.isDeleted());
    }
}
```

- `insert` uses `saveAndFlush` and translates the unique violation (see [exception taxonomy](../../spring-errors/references/exception-taxonomy.md)).
- `update` copies only mutable fields; immutable ones (SKU, ID) are never written.
- A private `findActiveEntity` centralizes the soft-delete filter.
- Return `false` when no active row matches; the handler raises not-found.

## Repository

```java
public interface ProductJpaRepository
        extends
            JpaRepository<ProductJpaEntity, UUID>,
            JpaSpecificationExecutor<ProductJpaEntity> {
}
```

Place it in `persistence/repository` with its `{Noun}Specifications`. Prefer Specifications for dynamic filters over derived query method explosions.
