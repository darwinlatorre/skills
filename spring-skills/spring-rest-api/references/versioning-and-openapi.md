# Versioning and OpenAPI

## API versioning (Spring Framework 7 native)

```yaml
spring:
  mvc:
    apiversion:
      default: "1"
      use:
        header: API-Version
```

- Declare `version = "1"` on every `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`.
- Clients send `API-Version: 1`; a missing header uses the default for backward compatibility; an unsupported version returns `400`.
- Introduce a breaking change as a new mapping with `version = "2"`; keep version 1 until clients migrate. Do not put versions in the URL.

## springdoc setup

```yaml
springdoc:
  open-api:
    info:
      title: Product Catalog API
      version: "1"
      description: "Send API-Version: 1 or omit the header to use the default version."
  api-docs:
    enabled: false          # off by default (application.yml)
  swagger-ui:
    enabled: false
  paths-to-match: /api/products,/api/products/**
  override-with-generic-response: false
```

`application-dev.yml` turns both on and sets `springdoc.swagger-ui.csrf.enabled: true` so Swagger UI sends the CSRF header on writes.

- `paths-to-match` lists the documented resources explicitly; add each new resource.
- `override-with-generic-response: false` stops `@RestControllerAdvice` handlers from adding generic responses to every operation; document errors per operation instead.
- Permit the documentation paths in security (`/v3/api-docs`, `/v3/api-docs/**`, `/v3/api-docs.yaml`, `/swagger-ui.html`, `/swagger-ui/**`); API calls still need a session.
- Declare the title, version, and description with `springdoc.open-api.info`, including how to send the version header. Do not add an `OpenAPI` bean for them.

## Documenting operations

- `@Tag(name, description)` on the controller; `@Operation(summary)` on each method.
- Document every success and error status. Error responses use `MediaType.APPLICATION_PROBLEM_JSON_VALUE`.
- `204` responses declare `content = @Content` (empty) so no schema is generated.
- `201` documents the `Location` header (`@Header(name = "Location", schema = @Schema(type = "string", format = "uri"))`).

### Composed annotations (standard)

Declare every documented response as a composed annotation. Group them in a package-private `final class {Noun}OpenApiResponses` with nested `@interface` annotations, each carrying one `@ApiResponse` and `@Retention(RUNTIME)`. Type-level ones (for example `@BadRequest`) apply to every operation. See [ProductOpenApiResponses.java](../assets/examples/ProductOpenApiResponses.java).

- One nested `@interface` per response meaning (`Created`, `Found`, `Listed`, `Updated`, `Deleted`, `NotFound`, `DuplicateSku`), named for the outcome, not the status code.
- `@Target(ElementType.TYPE)` for responses shared by every operation (`BadRequest`); `@Target(ElementType.METHOD)` for the rest.
- The holder is `final`, package-private, next to the controller, with `@NoArgsConstructor(access = AccessLevel.PRIVATE)`.
- Controllers never use inline `@ApiResponse`; add a new composed annotation instead.
