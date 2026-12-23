---
name: spring-domain-application
description: "Trigger: Spring domain model, invariants, use case, command, query, handler, port, transaction. Model aggregates and CQRS-lite slices behind ports."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.3.0"
---

# Spring Domain and Application

## Activation Contract

Use when creating or changing domain models, use cases, ports, handlers, application records, or transaction boundaries. Load [spring-architecture](../spring-architecture/SKILL.md) first. Hard Rules are mandatory; Recommended Practices are the preferred approach — adapt them to the case and state why when you deviate.

## Hard Rules

- Domain models and exceptions import no Spring, JPA, or validation types.
- The domain protects its invariants: no other layer can put a model in an invalid state.
- Each operation is one `*UseCase` interface extending the shared `CommandHandler<C, R>` or `QueryHandler<Q, R>`, and one `*Handler` implementing only that port.
- Handlers depend only on ports and the domain; they never see HTTP DTOs, JPA entities, or Spring Data types other than `Pageable`, `Page`, and `Sort`.
- Outbound ports speak domain types, application records, and Spring Data `Page` only.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Construction | `@Builder` on the validating all-args constructor; `create(...)` generates the UUID | IDs come from an external system |
| State changes | Intention methods (`rename`, `changePrice`); no setters, no `validate()`, no no-arg constructor | A framework requires a no-arg constructor (make it `protected`) |
| Invariant failures | `Invalid{Noun}Exception extends IllegalArgumentException` carrying the `field` | — |
| Existence | Ports return `Optional` / `boolean`; the handler throws `{Noun}NotFoundException` | — |
| Inputs and outputs | `*Command` and `*Query` records; reads return `*Result` or Spring Data `Page<*Result>`, never a custom page type; creation returns only the UUID | The client needs the created resource back |
| Edits | The aggregate carries its `version`; the command brings the one the client read, and a different one raises `Stale{Noun}VersionException` | — |
| Transactions | `@Transactional` on the handler only for read-modify-write across port calls; otherwise the adapter owns it | — |
| Write events | Logged after commit through a `{Noun}WriteLog` helper | The capability logs no business events |

## Decision Gates

| Need | Read |
| --- | --- |
| Aggregate shape, validation, equality, numeric rules | [Domain model](references/domain-model.md) |
| Commands, queries, ports, handlers, transactions | [Commands, queries, and ports](references/commands-queries-and-ports.md) |
| Exception types and HTTP mapping | [spring-errors](../spring-errors/SKILL.md) |
| Adapter for an outbound port | [spring-persistence](../spring-persistence/SKILL.md) |
| Log events from handlers | [Logging](../spring-configuration/references/logging.md) |

## Execution Steps

1. Write the model with its invariants and the domain exception.
2. Define the outbound port with only the operations the use cases need.
3. For each operation add the inbound port, its `Command` or `Query` record, and the handler in its slice folder.
4. Add application exceptions for not-found and client-fixable conflicts.

## Output Contract

Report the invariants enforced, ports added or changed, each slice with its handler, the transaction owner per operation, and deviations with their reason.

## References

- [Domain model](references/domain-model.md)
- [Commands, queries, and ports](references/commands-queries-and-ports.md)
- [Example index](assets/examples/README.md)
