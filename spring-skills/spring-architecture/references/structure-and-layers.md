# Structure and Layers

## Three architectural ideas, one tree

| Idea | Where it shows | Rule |
| --- | --- | --- |
| Screaming architecture | Top-level packages | Name packages after business capabilities (`products`, `identity`), never after technical roles. `shared` holds only business-neutral code. |
| Hexagonal (ports and adapters) | Inside each capability | `domain` and `application` form the core; `infrastructure/adapter/in` drives it, `infrastructure/adapter/out` is driven by it. |
| Vertical slices (CQRS-lite) | Inside `application` | Each operation lives in its own folder under `command/` (writes) or `query/` (reads). Commands and queries share the same outbound port and database. |

A capability creates only the layers it needs. `identity` has no `domain/` because it only reads the signed-in user.

## Dependency direction

```text
infrastructure  ──►  application  ──►  domain
(adapters, config)   (ports, handlers)  (model, invariants)
```

| Layer | May import | Must not import |
| --- | --- | --- |
| `domain` | JDK, Lombok | Spring, Jakarta Persistence, Jakarta Validation, web, application, infrastructure |
| `application` | `domain`, Spring stereotypes (`@Component`), `@Transactional`, transaction synchronization, SLF4J, `org.springframework.data.domain` paging types | Web types, JPA entities, other Spring Data types, HTTP DTOs, infrastructure |
| `infrastructure` | Everything above, frameworks | Another capability's infrastructure |

Spring annotations in `application` are an accepted pragmatic trade-off: handlers are `@Component` beans and own transaction boundaries. Do not move them to configuration classes to "purify" the layer.

## Ports

- **Inbound port** (`application/port/in/{Verb}{Noun}UseCase`): one interface per operation that extends `CommandHandler<C, R>` or `QueryHandler<Q, R>` from `shared/application/cqrs` and declares nothing else. Controllers depend on these.
- **Outbound port** (`application/port/out/{Noun}RepositoryPort` or `{Noun}Port`): what the application needs from persistence, identity providers, or other systems. Typed with domain models or application records only.
- Each handler implements exactly one inbound port.
- Each adapter implements exactly one outbound port.

## Data shapes per boundary

| Boundary | Shape | Example |
| --- | --- | --- |
| HTTP in | `{Op}{Noun}Req` record with Bean Validation, converts with `toCommand()` / `toQuery()` | `CreateProductReq` |
| Application in (write) | `{Op}{Noun}Command` record | `CreateProductCommand` |
| Application in (read) | `{Op}{Noun}Query` record | `ListProductsQuery` |
| Application out | `{Noun}Result` record with `static from(Domain)`; pages as Spring Data `Page<T>` | `ProductResult`, `Page<ProductResult>` |
| HTTP out | `{Op}{Noun}Res` record with `static from(...)`; pages as Spring Data `PagedModel<T>` | `GetProductRes`, `PagedModel<GetProductRes>` |
| Persistence | `{Noun}JpaEntity` mapped by `{Noun}PersistenceMapper` | `ProductJpaEntity` |

Never return a domain model or JPA entity from a controller. Never accept an HTTP DTO in the application layer.

## Cross-capability rules

- Consume another capability only through its inbound ports.
- Put a class in `shared` only when it is business-neutral and needed by more than one capability (CQRS contracts, global error handling, security, OpenAPI).
- Configuration classes live in `shared/infrastructure/config`.

## Refactoring existing code

Apply these rules to new code. Reorganize existing code only when the user explicitly asks; move one slice at a time and keep URLs, payloads, and status codes unchanged.
