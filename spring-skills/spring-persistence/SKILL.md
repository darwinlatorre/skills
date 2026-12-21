---
name: spring-persistence
description: "Trigger: Spring JPA entity, repository, Specification, pagination, soft delete, optimistic locking, Flyway migration. Persist domain models behind ports."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.1.0"
---

# Spring Persistence

## Activation Contract

Use when adding or changing JPA entities, mappers, persistence adapters, repositories, query filters, pagination, or Flyway migrations. Hard Rules are mandatory; Recommended Practices are the preferred approach — adapt them to the case and state why when you deviate.

## Hard Rules

- JPA entities are separate from domain models and never leave `{cap}/infrastructure/adapter/out/persistence`.
- Only the persistence adapter implements the outbound port and touches Spring Data; it returns domain types or application records.
- The schema changes only through versioned migrations (`ddl-auto: none`). Never edit an applied migration.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Mapping | Package-private `{Noun}PersistenceMapper` rebuilding the domain through its builder | — |
| Assigned IDs | Domain UUID with `Persistable<UUID>`, `isNew()` = `version == null` | The database generates IDs (`@GeneratedValue`, no `Persistable`) |
| Concurrency | `@Version Long version` | Append-only or never-updated tables |
| Audit | `@CreationTimestamp` `createdAt`, `updatable = false` | — |
| Deletion | Soft delete: `deleted` flag filtered in every read, update, and query | No history or legal need: hard delete |
| Writes | `insert` with `saveAndFlush`; updates mutate the managed entity inside `@Transactional` | — |
| Queries | `PredicateSpecification` with escaped, case-insensitive `LIKE` and metamodel attributes (`ProductJpaEntity_.sku`); `Slice` turned into `PageResult` | A fixed query fits a derived method |
| Constraints | `NOT NULL`, lengths, `CHECK`, `UNIQUE` mirroring the invariants | — |
| Flyway | Migrates at startup in every profile | Migrations run as a separate deployment step |
| Session | `spring.jpa.open-in-view: false` | — |

## Decision Gates

| Need | Read |
| --- | --- |
| Entity, mapper, adapter, port methods | [JPA adapters](references/jpa-adapters.md) |
| Filters, search, sorting, pagination | [Queries and pagination](references/queries-and-pagination.md) |
| Table, column, constraint, or data change | [Flyway migrations](references/flyway-migrations.md) |
| Translating constraint violations | [Exception taxonomy](../spring-errors/references/exception-taxonomy.md) |

## Execution Steps

1. Write the next migration; new `NOT NULL` columns need a default or a backfill.
2. Map the entity to the migration exactly (names, lengths, precision, nullability).
3. Update the mapper and the adapter; translate only client-fixable constraint violations.
4. Changing or deleting existing data is high risk: confirm with the user before writing it.

## Output Contract

Report migrations, entity and column changes, adapter methods, query behavior, and deviations with their reason.

## References

- [JPA adapters](references/jpa-adapters.md)
- [Queries and pagination](references/queries-and-pagination.md)
- [Flyway migrations](references/flyway-migrations.md)
- [Example index](assets/examples/README.md)
