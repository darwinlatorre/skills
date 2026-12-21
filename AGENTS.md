# Repository Skills

Load the skill that owns the requested change. Load additional skills only when the change crosses their boundaries.

| Skill | Scope |
| --- | --- |
| [angular-architecture](angular-skills/angular-architecture/SKILL.md) | Feature ownership, routes, layouts, environments, and Signals |
| [angular-data-access](angular-skills/angular-data-access/SKILL.md) | HttpClient, TanStack Query, caching, and mutations |
| [angular-forms](angular-skills/angular-forms/SKILL.md) | Forms, validation, submission, and error display |
| [angular-ui](angular-skills/angular-ui/SKILL.md) | Components, any UI component library (optional PrimeNG 21 guide), Tailwind CSS v4, and native CSS |
| [angular-auth](angular-skills/angular-auth/SKILL.md) | Login, session state, route guards, and permissions |

These five repository skills replace `angular-feature-architecture`. For existing agent installations, update the skill registrations to the new entries.

## Spring Boot

Load [spring-architecture](spring-skills/spring-architecture/SKILL.md) first for any Spring Boot backend change; it routes to the owner skills below. Their Hard Rules (architecture) are mandatory; their Recommended Practices are the preferred approach, adapted to each case, with the reference code as an example.

| Skill | Scope |
| --- | --- |
| [spring-architecture](spring-skills/spring-architecture/SKILL.md) | Screaming, hexagonal, and vertical-slice structure; naming; stack and formatting |
| [spring-domain-application](spring-skills/spring-domain-application/SKILL.md) | Domain models, invariants, use cases, ports, handlers, and transactions |
| [spring-rest-api](spring-skills/spring-rest-api/SKILL.md) | Controllers, DTOs, validation, API versioning, and OpenAPI |
| [spring-errors](spring-skills/spring-errors/SKILL.md) | Exception taxonomy and RFC 9457 problem details |
| [spring-persistence](spring-skills/spring-persistence/SKILL.md) | JPA adapters, queries, pagination, soft delete, and Flyway |
| [spring-configuration](spring-skills/spring-configuration/SKILL.md) | Profiles, environment variables, secrets, and logging |
| [spring-security-bff](spring-skills/spring-security-bff/SKILL.md) | OIDC backend-for-frontend, session, CSRF, logout, and current user |
