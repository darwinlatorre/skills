---
name: spring-architecture
description: "Trigger: Spring Boot feature, package structure, hexagonal, screaming architecture, vertical slice. Entry skill that routes Spring work to its owner."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.4.0"
---

# Spring Architecture

## Activation Contract

Load first for any Spring Boot backend change, then only the owner skills it touches. Check `pom.xml`, the package root, and existing conventions before writing.

In every Spring skill, **Hard Rules** are mandatory. **Recommended Practices** are the default: adapt them to the case and state why when you deviate. Files in `assets/` are examples, not templates.

## Hard Rules

- Name top-level packages after business capabilities, plus `shared`. Never create root `controllers/`, `services/`, or `repositories/` packages.
- Depend inward: `infrastructure` → `application` → `domain`. Keep frameworks out of `domain`, and web and JPA types out of `application`.
- Give each operation its own folder with one inbound port and one handler.
- Reach the core only through ports, also from another capability.
- Keep HTTP DTOs, domain models, and JPA entities inside their own boundary.
- Keep `shared` business-neutral.

## Recommended Practices

- Follow the [naming and code style](references/naming-and-code-style.md), unless the project has another consistent convention.
- Create only the layers, ports, and mappers the change needs.

## Decision Gates

| Change touches | Load |
| --- | --- |
| Entities, use cases, ports, transactions | [spring-domain-application](../spring-domain-application/SKILL.md) |
| Controllers, DTOs, validation, OpenAPI | [spring-rest-api](../spring-rest-api/SKILL.md) |
| Exceptions, `ProblemDetail` | [spring-errors](../spring-errors/SKILL.md) |
| JPA, queries, Flyway | [spring-persistence](../spring-persistence/SKILL.md) |
| Profiles, secrets, logs | [spring-configuration](../spring-configuration/SKILL.md) |
| Login, session, CSRF | [spring-security-bff](../spring-security-bff/SKILL.md) |
| Packages, layers, allowed imports | [Structure](references/structure-and-layers.md) |
| New service, versions, Maven | [Stack and build](references/stack-and-build.md) |

## Execution Steps

1. Identify the owning capability; create one only for a distinct business concept.
2. Build inside-out with the [feature recipe](references/feature-recipe.md) and the [folder tree](assets/feature-folder-tree.txt).
3. Run `./mvnw spotless:apply`, then `./mvnw clean verify`.

## Output Contract

Report the capability, files by layer, owner skills loaded, deviations with their reason, and observed build results.
