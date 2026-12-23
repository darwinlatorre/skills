---
name: spring-architecture
description: "Trigger: Spring Boot feature, package structure, hexagonal, screaming architecture, vertical slice. Entry skill that routes Spring work to its owner."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.3.0"
---

# Spring Architecture

## Activation Contract

Load first for any Spring Boot backend change, then only the owner skills the change touches. Check the existing `pom.xml`, package root, and conventions before writing.

Every spring skill has two kinds of guidance:

- **Hard Rules** — the architecture. Mandatory.
- **Recommended Practices** — the author's preferred way of doing things. Follow them by default, adapt them to the case, and state the reason when you deviate. The reference code in `assets/` is an example, not a template to copy blindly.

## Hard Rules

- Screaming architecture: top-level packages are business capabilities (`products`, `identity`) plus `shared`. Never create root `controllers/`, `services/`, or `repositories/` packages.
- Hexagonal inside each capability: `domain` ← `application` ← `infrastructure`. Domain imports no framework types; application imports no web or JPA types; the paging types of `org.springframework.data.domain` are the only Spring Data types it may use.
- Vertical slices: each operation has one inbound port (`*UseCase`) and one handler, in its own folder under `command/` or `query/`. The port extends the shared `CommandHandler<C, R>` or `QueryHandler<Q, R>`.
- Infrastructure reaches the core only through ports: controllers inject inbound ports, adapters implement outbound ports.
- Each boundary keeps its own data shape: HTTP DTOs stay in REST adapters, JPA entities stay in persistence adapters, domain models never leave through a controller.
- `shared` holds only business-neutral code; capabilities use each other only through inbound ports.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Naming | The [naming table](references/naming-and-code-style.md): `*Req`, `*Command`, `*Query`, `*Result`, `*Res`, `*Handler`, `*Port`, `*Adapter` | The project already follows another consistent convention |
| Spring in `application` | `@Component` handlers and `@Transactional` are allowed | — |
| Boilerplate | Records for data carriers; [Lombok](references/naming-and-code-style.md#lombok) for any other boilerplate | A library needs a plain mutable bean |
| Enums | `*Enum` types in an `enums` package inside the layer that owns them | — |
| Persistence folders | `entity`, `mappers`, `adapters`, and `repository`, each once it holds more than one class | — |
| Visibility | Package-private controllers, advice, mappers, configuration; `final` exceptions and utilities | Another package must use the class |
| Formatting | Spotless + Eclipse formatter checked in `validate` | The project enforces another formatter |
| Scope | Only the layers, ports, and mappers the change needs | — |

## Decision Gates

| Change touches | Load |
| --- | --- |
| Entities, invariants, use cases, ports, handlers, transactions | [spring-domain-application](../spring-domain-application/SKILL.md) |
| Controllers, DTOs, validation, versioning, pagination, OpenAPI | [spring-rest-api](../spring-rest-api/SKILL.md) |
| Exceptions, HTTP error mapping, `ProblemDetail` | [spring-errors](../spring-errors/SKILL.md) |
| JPA entities, repositories, queries, Flyway migrations | [spring-persistence](../spring-persistence/SKILL.md) |
| Profiles, environment variables, secrets, logging | [spring-configuration](../spring-configuration/SKILL.md) |
| Login, session, CSRF, logout, current user | [spring-security-bff](../spring-security-bff/SKILL.md) |
| Package layout or a new capability | [Structure](references/structure-and-layers.md) and [feature recipe](references/feature-recipe.md) |
| Stack versions, Maven, Spotless, Lombok setup | [Stack and build](references/stack-and-build.md) |

## Execution Steps

1. New service: start from the public template `darwinlatorre/spring-service-template` (`gh repo create <name> --template darwinlatorre/spring-service-template --private --clone`, then `./rename.sh <groupId> <artifactId>`). Existing service: identify the owning capability; create a new one only for a distinct business concept.
2. Build inside-out: domain → ports and handlers → persistence and migration → REST and errors → configuration and logs.
3. Place files by the [folder tree](assets/feature-folder-tree.txt).
4. Run `./mvnw spotless:apply`, then `./mvnw clean verify`.

## Output Contract

Report the capability, files grouped by layer, owner skills loaded, deviations from recommended practices with their reason, and observed build results.

## References

- [Structure and layers](references/structure-and-layers.md)
- [Naming and code style](references/naming-and-code-style.md)
- [Feature recipe](references/feature-recipe.md)
- [Stack and build](references/stack-and-build.md)
- [Folder tree](assets/feature-folder-tree.txt)
