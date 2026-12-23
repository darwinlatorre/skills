---
name: spring-rest-api
description: "Trigger: Spring controller, REST endpoint, request DTO, response DTO, Bean Validation, API version, OpenAPI, Swagger. Build thin versioned REST adapters."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.4.0"
---

# Spring REST API

## Activation Contract

Use when adding or changing controllers, HTTP request or response records, validation, API versioning, pagination, or OpenAPI documentation. Hard Rules are mandatory; Recommended Practices are the preferred approach — adapt them to the case and state why when you deviate.

## Hard Rules

- Controllers live in `{cap}/infrastructure/adapter/in/rest` and inject only inbound `*UseCase` ports.
- Convert at the edge: `Req` → command or query, result → `Res`. Never expose domain models, JPA entities, or application records.
- Controllers hold no business decisions and never catch exceptions to build responses.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Shape | Package-private `@RestController` on `/api/{plural-noun}` | — |
| DTOs | `{Verb}{Noun}Req` in `dto/req` with `toCommand()` / `toQuery()`; `{Verb}{Noun}Res` in `dto/res` with `from(...)` | — |
| Versioning | `version = "1"` on every mapping, `API-Version` header defaulting to `1` | The API already versions by URL |
| Validation | `@Valid` plus Bean Validation mirroring domain and database limits | — |
| Statuses | `POST` → `201` + absolute `Location` + `{ "id" }`; `GET` → `200`; `PUT` / `DELETE` → `204` | The client needs the created resource |
| Return type | Body for a plain `200`; `ResponseEntity` only for another status or headers | — |
| Lists | `Pageable` in, Spring Data `PagedModel<T>` out: `{ "content", "page": { "size", "number", "totalElements", "totalPages" } }` | — |
| Updates | `PUT` replaces only mutable fields and requires the `version` that was read; immutable IDs never appear in the request | Partial updates: use `PATCH` |
| OpenAPI | Off by default, on in `dev`; responses as composed annotations in `{Noun}OpenApiResponses` | — |

## Decision Gates

| Need | Read |
| --- | --- |
| Controller shape, DTOs, validation, pagination, filters | [Controllers and DTOs](references/controllers-and-dtos.md) |
| Version header, springdoc, `{Noun}OpenApiResponses` | [Versioning and OpenAPI](references/versioning-and-openapi.md) |
| Error bodies and codes | [spring-errors](../spring-errors/SKILL.md) |
| Authentication, CSRF on writes | [spring-security-bff](../spring-security-bff/SKILL.md) |

## Execution Steps

1. Create or extend the `Req` and `Res` records with their conversions.
2. Add or reuse response annotations in `{Noun}OpenApiResponses`.
3. Add the controller method: `@Operation`, responses, mapping with `version`, `@Valid` input, delegate to the port.
4. Register new paths in `springdoc.paths-to-match` and update the README endpoint table.

## Output Contract

Report each endpoint as `METHOD path → statuses`, DTOs added, validation constraints, documentation changes, and deviations with their reason.

## References

- [Controllers and DTOs](references/controllers-and-dtos.md)
- [Versioning and OpenAPI](references/versioning-and-openapi.md)
- [Example index](assets/examples/README.md)
