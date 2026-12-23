# Problem Details (RFC 9457)

## Feature advice

```java
@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(basePackages = "com.example.app.products.infrastructure.adapter.in.rest")
class ProductExceptionHandler {
    @ExceptionHandler(ProductNotFoundException.class)
    ProblemDetail handleNotFound(ProductNotFoundException exception) {
        return problem(HttpStatus.NOT_FOUND, exception.getMessage(), ProductErrorCodeEnum.PRODUCT_NOT_FOUND);
    }

    private static ProblemDetail problem(HttpStatus status, String detail, Enum<?> code) {
        var problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("code", code.name());
        return problem;
    }
}
```

- Package-private class in `{cap}/infrastructure/adapter/in/rest/exception`.
- `basePackages` limits it to the capability's controllers.
- `@Order(Ordered.HIGHEST_PRECEDENCE)`: Spring asks advice beans in order and uses the first one that can handle the exception. Without it, the global catch-all could answer a `ProductNotFoundException` with `500`.
- Return `ProblemDetail` directly; Spring writes `application/problem+json`.
- Use `forStatusAndDetail`; do not override `title` or `type`.
- One method per exception; a private `problem(...)` helper keeps each handler to one line.

Response body:

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Product with ID 9f… was not found.",
  "instance": "/api/products/9f…",
  "code": "PRODUCT_NOT_FOUND"
}
```

## Global advice

```java
@RestControllerAdvice
@RequiredArgsConstructor
class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
    private final ValidationErrorMapper validationErrorMapper;

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException exception, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        var errors = exception.getBindingResult().getAllErrors().stream()
                .map(validationErrorMapper::toResponse)
                .toList();
        var problem = exception.getBody();
        problem.setProperty("code", CommonErrorCodeEnum.VALIDATION_ERROR.name());
        problem.setProperty("errors", errors);
        return super.handleMethodArgumentNotValid(exception, headers, status, request);
    }
}
```

- Lives in `shared/infrastructure/adapter/in/web/exception`, with `dto/ValidationErrorRes` (`field`, `message`) and `mapper/ValidationErrorMapper`.
- Extending `ResponseEntityExceptionHandler` turns all Spring MVC exceptions (type mismatch, unsupported version, unreadable body, method not allowed) into standard problems without custom code.
- Enrich the existing body and call `super`; never rebuild the response.
- Order it `@Order(Ordered.LOWEST_PRECEDENCE)` so feature advice always runs first.

### Fallback for unexpected failures (recommended)

```java
@ExceptionHandler(Exception.class)
ProblemDetail handleUnexpected(Exception exception) throws Exception {
    if (exception instanceof AccessDeniedException || exception instanceof AuthenticationException) {
        throw exception;
    }
    log.error("Unhandled request failure", exception);
    var problem = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred.");
    problem.setProperty("code", CommonErrorCodeEnum.INTERNAL_ERROR.name());
    return problem;
}
```

- Without it, unhandled exceptions leave every advice and Spring Boot answers with its own error format, not `application/problem+json`.
- Rethrow security exceptions: Spring Security turns them into `401` / `403` only if they keep propagating.
- Never put the exception message in `detail`; log it with the stack trace instead.
- `ResponseEntityExceptionHandler`'s specific handlers still win for Spring MVC exceptions, because the most specific handler in the same advice is chosen.

## Validation error mapping

| Error kind | `field` | `message` |
| --- | --- | --- |
| Field constraint (`@Size`, `@NotNull`) | Field name | Constraint default message |
| Binding failure (type conversion) | Field name | Generic `"Invalid value."` — never the rejected input |
| Object-level (`@AssertTrue` on the record) | `null` | Constraint message |
| Missing message | as above | `"Invalid value."` |

```json
{
  "title": "Bad Request",
  "status": 400,
  "detail": "Invalid request content.",
  "code": "VALIDATION_ERROR",
  "errors": [{ "field": "sku", "message": "must not be blank" }]
}
```

## Code catalogue

Recommended: declare codes as enums instead of string literals.

| Enum | Location | Values in the reference |
| --- | --- | --- |
| `CommonErrorCodeEnum` | `shared/infrastructure/adapter/in/web/exception/enums` | `VALIDATION_ERROR`, `INTERNAL_ERROR` |
| `{Noun}ErrorCodeEnum` | `{cap}/infrastructure/adapter/in/rest/exception/enums` | `PRODUCT_NOT_FOUND`, `DUPLICATE_PRODUCT_SKU`, `PRODUCT_CONCURRENT_UPDATE` |

List every code in the README next to its status and cause. Codes are part of the public contract: never rename one without versioning the API.
