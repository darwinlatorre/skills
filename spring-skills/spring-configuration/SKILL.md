---
name: spring-configuration
description: "Trigger: Spring application.yml, profiles, environment variables, secrets, logback, structured logging, ECS, log events. Configure profiles and observable logs."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.1.0"
---

# Spring Configuration and Logging

## Activation Contract

Use when changing `application*.yml`, profiles, environment variables, secrets, `logback-spring.xml`, log levels, or business log events. Hard Rules are mandatory; Recommended Practices are the preferred approach — adapt them to the case and state why when you deviate.

## Hard Rules

- Secrets and credentials come from the environment. Never commit them, and never give them defaults in configuration files.
- Logs never contain secrets, tokens, or personal data.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Profiles | `application.yml` with production-safe defaults, `application-dev.yml`, `application-prod.yml` | Another environment differs in more than variables |
| Defaults | Secure by default; `dev` relaxes explicitly (Swagger on, `DEBUG`, cookie `secure: false`) | — |
| Variables | Short purpose-named variables (`DB_URL`) with no default in shared and `prod`; non-secret local defaults allowed in `dev` | — |
| Local secrets | An ignored `.env` plus a committed `.env.example` with every variable and placeholder values; each variable documented in the README per profile | — |
| Log output | stdout only: readable in `dev`, ECS JSON elsewhere, bounded async appender that never drops events | The platform requires files |
| Business events | SLF4J key-values with `event.action` = `{noun}.{past-verb}`; writes at `INFO` after commit, reads at `DEBUG` | — |
| Request logs | None in the app, no request ID header; rely on proxy access logs | No proxy logs requests |
| Health | Actuator with only `health` exposed at `/health` (`base-path: /`), probes on, `show-details: never`, public in security | The platform needs metrics or other management endpoints |

## Decision Gates

| Need | Read |
| --- | --- |
| Profile split, variables, secure defaults | [Profiles and secrets](references/profiles-and-secrets.md) |
| Logback, ECS, async queue, event logs | [Logging](references/logging.md) |
| OIDC client and session cookie | [spring-security-bff](../spring-security-bff/SKILL.md) |
| springdoc toggles | [Versioning and OpenAPI](../spring-rest-api/references/versioning-and-openapi.md) |

## Execution Steps

1. Put a setting in the shared file when every environment needs it; otherwise in the profile that differs.
2. Read anything secret or deployment-specific from an environment variable.
3. Update the README tables: profiles, variables, and log events.
4. Run locally with `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev`; deployments set `SPRING_PROFILES_ACTIVE=prod`.

## Output Contract

Report each setting with its file and profile, new variables, new log events with level and fields, and deviations with their reason.

## References

- [Profiles and secrets](references/profiles-and-secrets.md)
- [Logging](references/logging.md)
- [Example index](assets/examples/README.md)
