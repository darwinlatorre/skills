# Exception Taxonomy

## Layers

| Layer | Package | Base type | Created by | Example |
| --- | --- | --- | --- | --- |
| Domain | `{cap}.domain.exception` | `IllegalArgumentException` | Model validators | `InvalidProductException(field, message)` |
| Application | `{cap}.application.exception` | `RuntimeException` | Handlers, or adapters on behalf of a port contract | `ProductNotFoundException(UUID id)`, `DuplicateProductSkuException(Throwable cause)` |
| Infrastructure | — | Framework exceptions | Spring, Hibernate, JDBC | `DataIntegrityViolationException` |
| HTTP input | — | Spring MVC exceptions | Bean Validation, binding | `MethodArgumentNotValidException` |

## Application exceptions

```java
public final class ProductNotFoundException extends RuntimeException {
    public ProductNotFoundException(UUID id) {
        super("Product with ID " + id + " was not found.");
    }
}

/** The SKU is already reserved. The original failure is kept for diagnostics; the message describes only the conflict. */
public final class DuplicateProductSkuException extends RuntimeException {
    public DuplicateProductSkuException(Throwable cause) {
        super("A product with this SKU already exists.", cause);
    }
}
```

- The constructor takes the data needed for the message (an ID) or the `cause`; callers never pass free-text messages.
- Thrown by the handler for "not found" (the controller never decides existence) — including soft-deleted rows.
- Declared in the outbound port Javadoc when an adapter raises it.

## Translating infrastructure failures

```java
private static final String SKU_UNIQUE_CONSTRAINT = "products_sku_key";
private static final String UNIQUE_VIOLATION = "23505";

try {
    productJpaRepository.saveAndFlush(entity);
} catch (DataIntegrityViolationException exception) {
    if (exception.getCause() instanceof ConstraintViolationException violation
            && SKU_UNIQUE_CONSTRAINT.equals(violation.getConstraintName())
            && UNIQUE_VIOLATION.equals(violation.getSQLState())) {
        throw new DuplicateProductSkuException(exception);
    }
    throw exception;
}
```

- Match the exact constraint name and SQL state; a duplicate server-generated ID must not be reported as a SKU conflict.
- Use `saveAndFlush` so the violation surfaces inside the adapter call, not at commit time.
- Rely on the database for uniqueness, so concurrent requests are still rejected. Do not pre-check with a `SELECT`.
- Keep the constraint name stable in migrations (PostgreSQL default `{table}_{column}_key`, or name it explicitly).

## Domain exceptions at the HTTP edge (recommended)

`Req` constraints mirror every invariant, so `Invalid{Noun}Exception` normally never reaches a controller. Map it anyway as a safety net, with the same shape as Bean Validation errors so clients handle both alike:

```java
@ExceptionHandler(InvalidProductException.class)
ProblemDetail handleInvalidProduct(InvalidProductException exception) {
    var problem = problem(HttpStatus.BAD_REQUEST, "Invalid request content.", CommonErrorCode.VALIDATION_ERROR);
    problem.setProperty("errors", List.of(new ValidationErrorRes(exception.getField(), exception.getMessage())));
    return problem;
}
```

Skip it only when the domain exception cannot be triggered by request data.

## Concurrent updates (recommended for `@Version` entities)

A stale write fails at commit with Spring's `OptimisticLockingFailureException` (Hibernate's `OptimisticLockException` translated). It is raised outside the adapter, so map it in the feature advice instead of translating it to an application exception:

```java
@ExceptionHandler(OptimisticLockingFailureException.class)
ProblemDetail handleConcurrentUpdate(OptimisticLockingFailureException exception) {
    return problem(
            HttpStatus.CONFLICT,
            "The product was changed by another request. Retry the update.",
            ProductErrorCode.PRODUCT_CONCURRENT_UPDATE
    );
}
```

The client can retry because the request itself was valid.
