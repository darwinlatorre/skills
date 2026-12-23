# Naming and Code Style

## Naming

| Element | Pattern | Package |
| --- | --- | --- |
| Aggregate / entity | `Product` | `{cap}.domain.model` |
| Enum | `{Noun}Enum` (`ProductStatusEnum`, `ProductErrorCodeEnum`) | `enums` inside the owning package, for example `{cap}.domain.model.enums` |
| Domain exception | `Invalid{Noun}Exception` | `{cap}.domain.exception` |
| Shared use case contract | `CommandHandler<C, R>`, `QueryHandler<Q, R>` | `shared.application.cqrs` |
| Inbound port | `{Verb}{Noun}UseCase` | `{cap}.application.port.in` |
| Outbound port | `{Noun}RepositoryPort`, `{Noun}Port` | `{cap}.application.port.out` |
| Command handler + input | `{Verb}{Noun}Handler`, `{Verb}{Noun}Command` | `{cap}.application.command.{verb}` |
| Query handler + input | `{Verb}{Noun}Handler`, `{Verb}{Noun}Query` | `{cap}.application.query.{verb}` |
| Query output | `{Noun}Result` | `{cap}.application.query.result` |
| Application exception | `{Noun}NotFoundException`, `Duplicate{Noun}{Field}Exception` | `{cap}.application.exception` |
| Controller | `{Noun}Controller` | `{cap}.infrastructure.adapter.in.rest` |
| HTTP request / response | `{Verb}{Noun}Req`, `{Verb}{Noun}Res` | `...rest.dto.req`, `...rest.dto.res` |
| Feature error advice | `{Noun}ExceptionHandler` | `...rest.exception` |
| JPA entity | `{Noun}JpaEntity` | `{cap}.infrastructure.adapter.out.persistence`; `...persistence.entity` with more than one |
| Persistence adapter / mapper | `{Noun}PersistenceAdapter`, `{Noun}PersistenceMapper` | same; `...persistence.adapters` and `...persistence.mappers` with more than one |
| Spring Data repository | `{Noun}JpaRepository`, `{Noun}Specifications` | `...persistence.repository` |
| Other driven adapter | `{Tech}{Noun}Adapter` (for example `OidcUserAdapter`) | `{cap}.infrastructure.adapter.out.{tech}` |
| Configuration | `{Topic}Configuration` | `shared.infrastructure.config` |

- Use `{Verb}` from the use case (`Create`, `Update`, `Delete`, `Get`, `List`), plural nouns for lists (`ListProducts`).
- Folder names under `command/` and `query/` are the lowercase verb (`create`, `list`).
- Inject ports with names that read as actions: `private final CreateProductUseCase createProduct;`.
- Write identifiers, messages, logs, and docs in English.

## Java style

- Records for every immutable data carrier. Add `static from(...)` factories on output records and `toCommand()` / `toQuery()` on input records.
- Constructor injection only: `@RequiredArgsConstructor` with `private final` fields. Never field injection.
- Maximize Lombok: never hand-write code Lombok can generate (see the table below).
- Keep controllers, advice, mappers, and configuration package-private unless another package needs them. Declare exceptions and utility classes `final`.
- Use `var` for locals whose type is obvious from the right side.
- Prefer `Optional` returns from ports for lookups; `orElseThrow` with an application exception in handlers.
- Use pattern matching `instanceof` (`if (x instanceof OidcUser user)`).
- Comments: only to explain a non-obvious decision. Javadoc on ports or records when a contract is not evident (nullability, thrown exceptions).

## Lombok

Generate with Lombok every piece of boilerplate it covers; hand-write only members that carry logic.

| Need | Lombok | Where |
| --- | --- | --- |
| Constructor injection | `@RequiredArgsConstructor` | Handlers, controllers, adapters, advice |
| Getters | `@Getter` (class or field) | Domain models, JPA entities, exceptions with extra fields |
| Builders | `@Builder` on the constructor that receives the allowed fields | Domain models, JPA entities |
| Identity equality | `@EqualsAndHashCode(onlyExplicitlyIncluded = true)` + `@EqualsAndHashCode.Include` | Domain models |
| JPA constructor | `@NoArgsConstructor(access = AccessLevel.PROTECTED)` | JPA entities |
| Utility class | `final` + `@NoArgsConstructor(access = AccessLevel.PRIVATE)` | Specifications, log helpers, OpenAPI holders |
| Logger | `@Slf4j` | Any class that logs |

- Records need no Lombok; never replace a record with `@Value`.
- Hand-write: validation in domain constructors and intention methods, and `super(...)` constructors (exceptions, framework subclasses).
- Never use `@Data` on domain models or JPA entities: it exposes setters and generates field-based `equals` / `hashCode`.
- Avoid experimental Lombok features (`@UtilityClass`, `@ExtensionMethod`).

## Formatting (Spotless + Eclipse)

Use [eclipse-formatter.xml](../assets/eclipse-formatter.xml) at `.mvn/eclipse-formatter.xml`.

- 4 spaces, no tabs. The formatter never joins wrapped lines.
- One record component per line, closing parenthesis on its own line.
- One annotation per line on fields and record components.
- When a call or annotation wraps, one argument per line and the closing parenthesis on its own line. Short calls stay on one line.
- Builder and stream chains keep one call per line.
- Import groups separated by one blank line, in this order: `java`; `javax` and `jakarta`; other libraries (including `com.example`, Lombok, Swagger); `org.springframework`; static imports.

```java
public record CreateProductReq(
        @NotBlank
        @Size(max = 64)
        String sku,
        @NotNull
        BigDecimal price
) {
}
```
