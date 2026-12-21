# Profiles and Secrets

## Files

| File | Loaded | Contains |
| --- | --- | --- |
| `application.yml` | Always | Application name, banner off, JPA (`open-in-view: false`, `ddl-auto: none`), Flyway on (`enabled: true`), API versioning, OIDC client, secure session cookie, ECS environment label, documentation off |
| `application-dev.yml` | `dev` | Local datasource URL, local OIDC defaults, `DEBUG` for the application package, Swagger on with CSRF, cookie `secure: false` |
| `application-prod.yml` | `prod` | Datasource from the environment |

Templates: [application.yml](../assets/examples/application.yml), [application-dev.yml](../assets/examples/application-dev.yml), [application-prod.yml](../assets/examples/application-prod.yml).

## Shared settings worth keeping

```yaml
spring:
  application:
    name: app
  main:
    banner-mode: "off"
  jpa:
    open-in-view: false        # no lazy loading from controllers
    hibernate:
      ddl-auto: none           # Flyway owns the schema
logging:
  level:
    # Silence the generated-password warning; users come from OIDC.
    org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration: ERROR
  structured:
    ecs:
      service:
        environment: ${APP_ENVIRONMENT:production}
```

## Environment variables

Document a table like this in the README:

| Variable | `dev` | `prod` |
| --- | --- | --- |
| `DB_URL` | — (fixed local URL) | Required |
| `DB_USERNAME`, `DB_PASSWORD` | Required | Required |
| `OIDC_ISSUER_URI` | Default local Keycloak | Required |
| `OIDC_CLIENT_ID` | Default local client | Required |
| `OIDC_CLIENT_SECRET` | Required | Required |
| `APP_ENVIRONMENT` | — | Optional log label, default `production` |

- Use short, purpose-named variables (`DB_URL`) bound in YAML, rather than relying on Spring's relaxed binding names in deployments.
- A required variable has no default, so startup fails fast when it is missing.
- `.env` is for local use only and must be listed in `.gitignore`.
- Commit a `.env.example` with every variable, placeholder values, and a comment per group saying which profile requires it. Never put a real value in it.
- Spring does not read `.env`: export it before running (`set -a; . ./.env; set +a`) or let the IDE load it.

## Health endpoint

```yaml
management:
  endpoints:
    web:
      base-path: /
      exposure:
        include: health
  endpoint:
    health:
      show-details: never
      probes:
        enabled: true
```

- `GET /health` (`UP`, or `503` with `DOWN`), `/health/liveness`, `/health/readiness`; no `/actuator` path and no other management endpoint.
- Permit `/health` and `/health/**` in the security chain; details stay hidden, so the database check never leaks information.

## Running

- Local: `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev`.
- Deployment: `SPRING_PROFILES_ACTIVE=prod`.
- Without a profile the app uses only `application.yml`: production-safe, ECS logs, documentation off.
