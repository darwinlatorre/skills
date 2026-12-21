![Skills for Angular and Spring Boot](assets/banner.svg)

# Skills

Agent skills with my conventions for building Angular frontends and Spring Boot backends.

## Install

```bash
# Choose from the list
npx skills add darwinlatorre/skills

# Install one skill globally
npx skills add darwinlatorre/skills --skill angular-ui --global
```

Skills link to each other, so install the whole family you work with.

## Angular

| Skill | Covers |
| --- | --- |
| [angular-architecture](angular-skills/angular-architecture/SKILL.md) | Features, routes, layouts, environments, Signals |
| [angular-data-access](angular-skills/angular-data-access/SKILL.md) | HttpClient, TanStack Query, mutations |
| [angular-forms](angular-skills/angular-forms/SKILL.md) | Forms, validation, submission |
| [angular-ui](angular-skills/angular-ui/SKILL.md) | Components, UI libraries, Tailwind CSS v4 |
| [angular-auth](angular-skills/angular-auth/SKILL.md) | Login, sessions, guards, permissions |

## Spring Boot

Start with `spring-architecture`; it routes to the others.

| Skill | Covers |
| --- | --- |
| [spring-architecture](spring-skills/spring-architecture/SKILL.md) | Hexagonal structure, vertical slices, naming |
| [spring-domain-application](spring-skills/spring-domain-application/SKILL.md) | Domain models, use cases, ports, transactions |
| [spring-rest-api](spring-skills/spring-rest-api/SKILL.md) | Controllers, DTOs, versioning, OpenAPI |
| [spring-errors](spring-skills/spring-errors/SKILL.md) | Exceptions, RFC 9457 problem details |
| [spring-persistence](spring-skills/spring-persistence/SKILL.md) | JPA, queries, Flyway |
| [spring-configuration](spring-skills/spring-configuration/SKILL.md) | Profiles, secrets, logging |
| [spring-security-bff](spring-skills/spring-security-bff/SKILL.md) | OIDC, sessions, CSRF, logout |

## Third-party skills

[`install-my-skills.sh`](install-my-skills.sh) installs the external skills I also use. It does not install the ones in this repository.
