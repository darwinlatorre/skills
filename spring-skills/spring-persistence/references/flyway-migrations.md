# Flyway Migrations

## Setup

- Dependencies: `spring-boot-starter-flyway` and `flyway-database-postgresql`.
- Location: `src/main/resources/db/migration`.
- `spring.jpa.hibernate.ddl-auto: none` — Hibernate never creates or validates the schema.
- Set `spring.flyway.enabled: true` in the shared `application.yml`: every profile, including tests that start the context, migrates at startup.
- Tests that start the context run against a dedicated database; Flyway migrates it, so no manual setup step exists.
- A database created before Flyway has no `flyway_schema_history`: recreate it, or start once with `--spring.flyway.baseline-on-migrate=true --spring.flyway.baseline-version={last applied version}`. Never leave `baseline-on-migrate` in configuration.

## Naming

`V{n}__{snake_case_description}.sql` with consecutive integers and a verb:

```text
V1__create_products.sql
V2__add_product_created_at.sql
V3__add_product_version.sql
V4__add_product_deleted.sql
V5__create_spring_session.sql
```

One concern per migration. Never edit, rename, or delete an applied migration; fix forward with a new version.

## Table creation

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE CHECK (length(btrim(sku)) > 0),
    name VARCHAR(200) NOT NULL CHECK (length(btrim(name)) > 0),
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0)
);
```

| Rule | Example |
| --- | --- |
| Plural snake_case table names, snake_case columns | `products`, `created_at` |
| `UUID` primary key without a default | The application assigns it |
| Text: `VARCHAR(n)` matching the domain limit, `NOT NULL`, non-blank `CHECK` | `CHECK (length(btrim(name)) > 0)` |
| Money: `NUMERIC(12, 2)` with range `CHECK` | 10 integer + 2 fraction digits |
| Uniqueness in the database | `UNIQUE` (default name `products_sku_key`, which the adapter matches) |
| Timestamps: `TIMESTAMP WITH TIME ZONE` | maps to `Instant` |

## Evolving existing tables

```sql
ALTER TABLE products
    ADD COLUMN created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE products
    ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE products
    ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE;
```

- New `NOT NULL` columns need a `DEFAULT` (or a backfill step) so existing rows stay valid.
- Document approximations: existing rows get the migration timestamp, not their real creation time.
- If a constraint name is referenced in code, name it explicitly or keep the default stable; renaming it breaks error translation.
- Changing or deleting existing data, dropping columns, or narrowing types is high risk: ask before writing it and plan a reversible path.
