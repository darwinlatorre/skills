# Feature Recipe

Ordered checklist for a new capability or a new operation. Create only the files the operation needs.

## New capability (for example `orders`)

1. **Domain** — `orders/domain/model/Order.java` with a validating constructor, `@Builder`, a `create(...)` factory that assigns the UUID, and intention methods. Add `domain/exception/InvalidOrderException.java`. See [spring-domain-application](../../spring-domain-application/SKILL.md).
2. **Outbound port** — `application/port/out/OrderRepositoryPort.java` with the operations the use cases need (`insert`, `findById`, `list`, `update`, `delete`).
3. **Per operation** — `port/in/{Verb}OrderUseCase.java` extending `CommandHandler` or `QueryHandler`, then `command/{verb}/` or `query/{verb}/` with the handler and its `Command` or `Query` record. Reads return `query/result/OrderResult.java`.
4. **Application exceptions** — `application/exception/OrderNotFoundException.java` and any conflict the client can fix.
5. **Migration** — next `V{n}__create_orders.sql` with constraints matching the domain rules. See [spring-persistence](../../spring-persistence/SKILL.md).
6. **Persistence adapter** — `OrderJpaEntity`, `OrderPersistenceMapper`, `repository/OrderJpaRepository`, optional `repository/OrderSpecifications`, and `OrderPersistenceAdapter` implementing the port. Group them in `entity/`, `mappers/`, and `adapters/` once the capability has more than one of a kind.
7. **REST adapter** — `OrderController`, `dto/req/*Req`, `dto/res/*Res`, `OrderOpenApiResponses`. See [spring-rest-api](../../spring-rest-api/SKILL.md).
8. **Errors** — `rest/exception/OrderExceptionHandler` scoped to the capability's REST package. See [spring-errors](../../spring-errors/SKILL.md).
9. **Logs** — write events after commit (`order.created`), read events at `DEBUG`. See [spring-configuration](../../spring-configuration/SKILL.md).
10. **Configuration** — add the new paths to `springdoc.paths-to-match`; review security rules. See [spring-security-bff](../../spring-security-bff/SKILL.md).
11. **Docs** — update the README endpoint table, error codes, and log events.
12. **Verify** — `./mvnw spotless:apply`, then `./mvnw clean verify`.

## New operation on an existing capability

Steps 3, 4 (if a new failure exists), 6 (if the port grows), 7, 8 (if a new exception maps to HTTP), 9, and 11.

## Defense in depth for each business rule

Express the same rule at three levels so each layer fails safely on its own:

| Level | Mechanism | Example for "SKU 1–64 chars" |
| --- | --- | --- |
| HTTP | Bean Validation on the `Req` record | `@NotBlank @Size(max = 64)` |
| Domain | Validation in the constructor and intention methods | `validateText(sku, 64, ...)` |
| Database | Column type and `CHECK` / `UNIQUE` constraints | `VARCHAR(64) NOT NULL UNIQUE CHECK (length(btrim(sku)) > 0)` |
