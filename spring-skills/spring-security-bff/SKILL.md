---
name: spring-security-bff
description: "Trigger: Spring Security, OIDC, OAuth2 login, BFF, session cookie, CSRF, logout, current user, Keycloak. Run the SPA backend-for-frontend with server sessions."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.1.0"
---

# Spring Security BFF

## Activation Contract

Use when changing authentication, authorization, session or CSRF behavior, logout, the current-user endpoint, or the OIDC provider of a backend that serves an SPA. When the SPA changes, also load the `angular-auth` skill and its cookie session BFF guide. Hard Rules are mandatory; Recommended Practices are the preferred approach — adapt them to the case and state why when you deviate.

## Hard Rules

- Tokens stay on the server: the backend is a confidential OIDC client and the browser holds only the session cookie and the `XSRF-TOKEN` cookie.
- CSRF stays enabled for session-authenticated APIs.
- Provider claims are read only in the security adapter behind `UserPort`; the rest of the code uses the `User` record.
- SPA and backend are served from one origin.

## Recommended Practices

| Practice | Prefer | Adapt when |
| --- | --- | --- |
| Chain | One `SecurityFilterChain` in `shared/infrastructure/config`; `/health` and documentation paths public, everything else authenticated | Several clients need separate chains |
| Entry points | `/api/**` → `401` without redirect; pages → `/oauth2/authorization/oidc` | — |
| After login | `NullRequestCache`, so login always lands on the SPA | — |
| CSRF | `CsrfConfigurer::spa` with the `X-XSRF-TOKEN` header | — |
| Logout | XHR `POST /logout` → `202` with the provider end-session URL in `Location` | The SPA logs out with a full navigation |
| Session store | Spring Session JDBC in the application database, tables created by a Flyway migration, 30-minute idle timeout | A single instance where restarts may sign everyone out: keep the in-memory session |
| Cookie | `HttpOnly`, `Secure`, `SameSite=Lax`; `dev` sets `secure: false` only for `http://localhost` | — |
| Registration | Provider-neutral ID `oidc`, scopes `openid,profile,email` | — |
| Authorization | Authentication only until roles exist; then map provider roles to authorities in one place | — |
| Provider tokens | Access and refresh tokens in the default in-memory authorized client service; the session row holds only the `OidcUser` and ID token | The BFF calls APIs with the user's token: `JdbcOAuth2AuthorizedClientService` and encrypt the refresh token |

## Decision Gates

| Need | Read |
| --- | --- |
| Filter chain, entry points, CSRF, logout, cookies, registration, session store | [BFF session flow](references/bff-session-flow.md) |
| Current user, claims, authorization rules | [Identity port](references/identity-port.md) |
| Secrets and provider variables | [Profiles and secrets](../spring-configuration/references/profiles-and-secrets.md) |

## Execution Steps

1. State who gains or loses access before writing; security changes are high risk.
2. Change the chain or registration in one place; extend `User` instead of exposing `OidcUser`.
3. Update the README authentication table and the provider setup (redirect and post-logout URIs).

## Output Contract

Report the access change, affected cookies or headers, required provider configuration, and deviations with their reason.

## References

- [BFF session flow](references/bff-session-flow.md)
- [Identity port](references/identity-port.md)
- [Example index](assets/examples/README.md)
