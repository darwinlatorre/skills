# JPA Adapters

## Entity

```java
@Entity
@Table(name = "products")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProductJpaEntity {
    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String sku;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Version
    @Column(nullable = false)
    private Long version;

    @Column(nullable = false)
    private boolean deleted;

    @Builder
    public ProductJpaEntity(UUID id, String sku, String name, BigDecimal price, Long version) { ... }

    void markDeleted() {
        deleted = true;
    }
}
```

| Rule | Reason |
| --- | --- |
| `@NoArgsConstructor(access = PROTECTED)` | JPA needs it; application code must not use it. |
| `@Builder` on a constructor without `createdAt` and `deleted`; no setters | Only Hibernate and `markDeleted()` set them. |
| `@Id UUID` without `@GeneratedValue` | The domain generates the ID. |
| `@Version Long` on every entity | Hibernate increments it, so a stale update fails instead of overwriting newer data. A null version also tells Spring Data that the entity is new, so it calls `persist` without an extra `SELECT`. Use `Long`, never `long`: a primitive is never null. Existing rows get an initial version from the migration. |
| No `Persistable` | It would repeat the rule above. Without `@Version`, an entity with an assigned ID looks saved and costs a `SELECT` before every insert. |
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

- `final`, `@Component`, injected into the adapter. Package-private until another package needs it.
- `toDomain` goes through the domain builder, so stored data is re-validated.
- Map `version` both ways, so a stale product is detected. Never map `createdAt` or `deleted`; they belong to persistence.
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
    public void insert(Product product) {
        saveNow(mapper.toJpaEntity(product));
    }

    @Override
    public void update(Product product) {
        saveNow(mapper.toJpaEntity(product));
    }

    @Override
    @Transactional
    public boolean delete(UUID id) {
        var existing = findActiveEntity(id);
        if (existing.isEmpty()) return false;
        var entity = existing.orElseThrow();
        entity.markDeleted();
        saveNow(entity);
        return true;
    }

    /** Writes immediately, so conflicts are reported here and not at commit. */
    private void saveNow(ProductJpaEntity entity) {
        try {
            productJpaRepository.saveAndFlush(entity);
        } catch (OptimisticLockingFailureException exception) {
            throw new StaleProductVersionException(entity.getId(), exception);
        } catch (DataIntegrityViolationException exception) {
            // unique violation → DuplicateProductSkuException; anything else is rethrown
        }
    }

    private Optional<ProductJpaEntity> findActiveEntity(UUID id) {
        return productJpaRepository.findById(id).filter(entity -> !entity.isDeleted());
    }
}
```

- `saveNow` inserts an entity without a version and updates any other. It translates the unique violation and the stale version (see [exception taxonomy](../../spring-errors/references/exception-taxonomy.md)).
- `update` saves the whole entity. `createdAt` survives because its column is not updatable; the domain keeps immutable fields such as the SKU.
- A private `findActiveEntity` centralizes the soft-delete filter.
- `delete` returns `false` when no active row matches; the handler raises not-found.

## Repository

```java
public interface ProductJpaRepository
        extends
            JpaRepository<ProductJpaEntity, UUID>,
            JpaSpecificationExecutor<ProductJpaEntity> {
}
```

## Folders

| Folder under `out/persistence` | Holds |
| --- | --- |
| `entity/` | `{Noun}JpaEntity` |
| `mappers/` | `{Noun}PersistenceMapper` |
| `adapters/` | `{Noun}PersistenceAdapter` |
| `repository/` | `{Noun}JpaRepository`, `{Noun}Specifications` |

Create `entity`, `mappers`, or `adapters` when it would hold more than one class; a single class stays in `persistence`. Make public only the classes and methods another folder uses.

Place the repository in `persistence/repository` with its `{Noun}Specifications`. Prefer Specifications for dynamic filters over derived query method explosions.
