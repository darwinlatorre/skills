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
                predicates.add(criteria.like(
                        criteria.lower(product.get(ProductJpaEntity_.name)),
                        criteria.lower(criteria.literal(containsLiteral(filters.name()))),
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
| `lower(...)` on both sides | Case-insensitive search. |
| Inclusive ranges (`>=`, `<=`) | Matches the documented API contract. |

## Pagination

```java
var page = PageRequest.of(query.page(), query.size(), Sort.by(ProductJpaEntity_.SKU));
var slice = productJpaRepository.findBy(
        ProductSpecifications.activeMatching(query),
        results -> results.slice(page)
);
return new PageResult<>(
        slice.getContent().stream().map(mapper::toDomain).toList(),
        query.page(),
        query.size(),
        slice.hasNext()
);
```

- Use `findBy(spec, q -> q.slice(page))`: a `Slice` avoids the extra `COUNT` query that `Page` runs.
- Always sort by a unique, stable column so pages do not overlap or skip rows; name it with the metamodel constant (`ProductJpaEntity_.SKU`).
- Page numbers are zero-based; size bounds (1–100) are validated at the HTTP edge.
- The port returns `PageResult<Domain>` (`shared/application/query/result`) with `slice.hasNext()`; never return a Spring Data `Slice` or `Page` from the adapter.
- No totals: add a `COUNT` only if a client needs them.
