# Queries and Pagination

## Dynamic filters with `PredicateSpecification`

The Hibernate annotation processor generates `{Noun}JpaEntity_` next to each entity at compile time (see [stack and build](../../spring-architecture/references/stack-and-build.md#build-plugins)).

```java
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ProductSpecifications {
    public static PredicateSpecification<ProductJpaEntity> activeMatching(ListProductsQuery filters) {
        return (product, criteria) -> {
            var predicates = new ArrayList<Predicate>();
            predicates.add(criteria.isFalse(product.get(ProductJpaEntity_.deleted)));
            if (filters.sku() != null) {
                predicates.add(criteria.equal(product.get(ProductJpaEntity_.sku), filters.sku()));
            }
            if (filters.name() != null) {
                var name = ((HibernateCriteriaBuilder) criteria).value(containsLiteral(filters.name()));
                predicates.add(criteria.like(
                        criteria.lower(product.get(ProductJpaEntity_.name)),
                        criteria.lower(name),
                        '!'));
            }
            if (filters.minPrice() != null) {
                predicates.add(criteria.greaterThanOrEqualTo(product.get(ProductJpaEntity_.price), filters.minPrice()));
            }
            return criteria.and(predicates.toArray(Predicate[]::new));
        };
    }

    private static String containsLiteral(String value) {
        return "%" + value.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
    }
}
```

| Rule | Reason |
| --- | --- |
| Static factory per use case (`activeMatching`) taking the application query record | One place for the filter semantics. |
| Attributes from the static metamodel (`ProductJpaEntity_.sku`), never string names | A renamed field breaks compilation instead of failing at runtime. |
| Always add the `deleted = false` predicate first | Soft-deleted rows never leak. |
| Add each optional filter only when non-null; combine with AND | Absent filters do not constrain. |
| Escape `!`, `%`, `_` and pass the escape char `'!'` to `like` | User input is a literal substring, never a wildcard pattern. |
| Text through `HibernateCriteriaBuilder.value`, never `criteria.literal` | `literal` writes the text into the SQL, where it also reaches the SQL logs; `value` sends it as a parameter. |
| `lower(...)` on both sides | Case-insensitive search. |
| Inclusive ranges (`>=`, `<=`) | Matches the documented API contract. |

## Pagination

Use Spring Data end to end. Never create a page type or compute totals by hand.

```java
@Override
public Page<Product> list(ListProductsQuery query) {
    return productJpaRepository.findBy(
            ProductSpecifications.activeMatching(query),
            results -> results.page(withStableOrder(query.pageable()))
    ).map(mapper::toDomain);
}

private static Pageable withStableOrder(Pageable pageable) {
    var sort = pageable.getSort().and(Sort.by(ProductJpaEntity_.ID));
    return PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sort);
}
```

- Always append a unique column, so pages do not overlap or skip rows; name it with the metamodel constant.
- The query record allows only known sort properties. A raw property would expose internal columns or fail with a `500`.
- `spring.data.web.pageable.max-page-size: 100` caps the size at the HTTP edge.
- `Page` runs an extra `COUNT`. If a client needs no totals and the table is very large, use Spring Data's own `Slice` instead.
