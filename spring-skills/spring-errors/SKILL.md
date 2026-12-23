---
name: spring-errors
description: "Trigger: Spring exception, error handling, ControllerAdvice, ProblemDetail, RFC 9457, error code, 404, 409, validation error. Map errors by layer and context."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.3.0"
---

# Spring Errors

## Activation Contract

Use when creating exceptions, translating infrastructure failures, or mapping errors to HTTP responses. Hard Rules are mandatory; Recommended Practices are the preferred approach — adapt them to the case and state why when you deviate.

## Hard Rules

- Exceptions live in the layer that knows the failure: invariants in `domain/exception`, use case outcomes in `application/exception`. See the [taxonomy](references/exception-taxonomy.md).
- Infrastructure failures never leak into the core: adapters translate what the client can act on, keep the original as `cause`, and rethrow the rest unchanged.
- HTTP mapping happens only in advice classes; controllers and handlers never build error responses.
- Error responses never expose SQL, stack traces, persistence details, or rejected input.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Body | RFC 9457 `ProblemDetail`, default title, `code` in `UPPER_SNAKE_CASE` | — |
| Advice | `{Noun}ExceptionHandler` scoped by `basePackages`, `@Order(HIGHEST_PRECEDENCE)`; one `GlobalExceptionHandler` extending `ResponseEntityExceptionHandler`, `LOWEST_PRECEDENCE` | — |
| Not found | `{Noun}NotFoundException` → `404`, `{NOUN}_NOT_FOUND` | — |
| Taken unique key | Translate the exact constraint → `409`, `DUPLICATE_{NOUN}_{FIELD}` | The key is server-generated (a bug: let it fail) |
| Concurrent update | `Stale{Noun}VersionException`, raised by the handler and by the adapter → `409`, `{NOUN}_CONCURRENT_UPDATE`, detail asks to read again | — |
| Domain safety net | `Invalid{Noun}Exception` → `400`, `VALIDATION_ERROR` with `errors[{field, message}]` | Request data can never trigger it |
| Unexpected failure | Global catch-all → `500`, `INTERNAL_ERROR`, generic detail, log it; rethrow security exceptions | 500s are standardized elsewhere |
| Codes | `{Noun}ErrorCodeEnum` plus shared `CommonErrorCodeEnum`, each in an `enums` package | A capability with a single code |
| Impossible state | `IllegalStateException`, ending in the generic `500` | — |

## Decision Gates

| Need | Read |
| --- | --- |
| Where an exception belongs, constraint translation, concurrency | [Exception taxonomy](references/exception-taxonomy.md) |
| Advice shape, ordering, fallback, validation errors, codes | [Problem details](references/problem-details.md) |

## Execution Steps

1. Create the exception in its layer; its constructor builds the message.
2. If infrastructure causes it, translate it in the adapter by exact constraint name and SQL state.
3. Map it in the feature advice and document the status in `{Noun}OpenApiResponses`.
4. Add the code to the README error table.

## Output Contract

Report each exception with its layer, trigger, status, and `code`, and deviations with their reason.

## References

- [Exception taxonomy](references/exception-taxonomy.md)
- [Problem details](references/problem-details.md)
- [Example index](assets/examples/README.md)
