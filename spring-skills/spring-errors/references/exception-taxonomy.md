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
    var problem = problem(HttpStatus.BAD_REQUEST, "Invalid request content.", CommonErrorCodeEnum.VALIDATION_ERROR);
    problem.setProperty("errors", List.of(new ValidationErrorRes(exception.getField(), exception.getMessage())));
    return problem;
}
```

Skip it only when the domain exception cannot be triggered by request data.

## Concurrent updates

Someone can change a product between reading and saving it in two ways. Both give the client the same answer:

| Case | Detected by |
| --- | --- |
| Two people open the same form and save one after the other | The handler compares the version in the command with the saved one |
| Two requests read the same version and save at once | `@Version`: `saveAndFlush` fails with `OptimisticLockingFailureException`, which the adapter translates |

Both raise `Stale{Noun}VersionException` from `application/exception`, mapped once in the feature advice:

```java
@ExceptionHandler(StaleProductVersionException.class)
ProblemDetail handleConcurrentUpdate(StaleProductVersionException exception) {
    return problem(
            HttpStatus.CONFLICT,
            "The product was changed by another request. Read it again and retry.",
            ProductErrorCodeEnum.PRODUCT_CONCURRENT_UPDATE
    );
}
```

`@Version` alone does not cover the first case: the second request reads the newest row before saving, so the client must send the version it saw. Sending the same request again fails again; the client has to read the product first.
