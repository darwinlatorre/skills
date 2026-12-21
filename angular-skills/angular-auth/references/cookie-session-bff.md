# Provider-Neutral Cookie Sessions

Angular talks to Spring under the same public origin. Spring acts as a backend for frontend (BFF): it signs in with the selected identity provider, keeps provider tokens and secrets on the server, and issues an opaque application session cookie. Do not choose an OAuth SDK in Angular for this architecture.

Route `/api` (including the registered callback) to Spring through the same-origin proxy. Set the application's `environment.baseUrl` to `/api` for cookie-protected feature requests instead of copying the standalone environment fixture's external URL.

## Browser contract

| Endpoint | Behavior |
| --- | --- |
| `GET /api/session/login` | Top-level browser navigation. Start the configured provider flow and redirect; do not call it through `HttpClient`. |
| Provider callback on the BFF | Validate the response, establish the application session, and redirect to a fixed or allowlisted local destination. |
| `GET /api/session` | Return `200` with `{ id, permissions }` or `401` when no valid session exists. Materialize a fresh CSRF cookie when needed, including after the login callback. Never return provider tokens. |
| `POST /api/session/logout` | Validate CSRF for an active session, invalidate the application session, expire its cookie, and return `204` after success. |

Set `Cache-Control: no-store` on session and callback responses. Keep API errors as API responses, not redirects into the provider. Distinguish `401`, `403`, and network or server failures; a failing request is not proof of logout. Reset private client caches on account changes and confirmed logout. The example uses an in-memory query cache; persisted caches and cross-tab state need separate account isolation or clearing.

## Choose a provider on the server

| Provider | Server-side integration |
| --- | --- |
| Auth0 | Register a Regular Web Application and use its OIDC issuer. |
| Keycloak | Register a confidential OIDC client in the chosen realm and enable Standard Flow. |
| Supabase Auth | To use generic OIDC, enable its OAuth 2.1 server, configure its authorization UI, register the client, and verify discovery, client authentication, and `openid` support for the deployment. For ordinary Supabase Auth, use a server-side adapter to complete its supported sign-in flow and create the same BFF session. Do not assume the two modes are interchangeable. |

Use a supported server-side client library. For OIDC, use Authorization Code with PKCE `S256`, explicit trusted issuers, exact registered callbacks, and validated `state` and `nonce`. Validate ID token signature, issuer, audience, and expiry; do not use an access token as an ID token. Resolve identities by `(issuer, subject)`, not email, and translate provider claims into application permissions enforced by the backend. Configure only the needed scopes. Local logout and provider-wide single logout are separate capabilities; do not promise both unless the integration implements and verifies both.

## Cookies and CSRF

- Issue the session cookie with `HttpOnly`, `Secure`, an explicit `Path`, and no `Domain` by default. Start with `SameSite=Lax` for the usual top-level GET callback and verify the actual provider response mode. Rotate the session ID at login and enforce idle and absolute expiration server-side.
- Keep Spring Security CSRF protection enabled for state-changing browser requests, including logout and any local credential form. OAuth navigation and callback correlation are separate: validate the flow's `state` and OIDC `nonce`. Do not use `GET` for logout or business writes.
- For Angular's default XSRF integration, use a separate, JavaScript-readable `XSRF-TOKEN` cookie scoped so the SPA can read it, and validate `X-XSRF-TOKEN` on the backend. Keep the **session** cookie `HttpOnly`. Use the installed Spring Security version's SPA guidance and obtain a fresh CSRF token after login or logout before the next protected write.
- Keep the example same-origin. If deploying across origins, explicitly design credential inclusion, exact CORS origins, cookie scope, and CSRF token delivery; Angular does not automatically attach the XSRF header to cross-origin requests. If adding SSR, use request-scoped session and cache handling; do not serialize credentials into HTML.

## Verification before release

Test callback validation, cookie attributes and session rotation, rejection of writes without a valid CSRF token, allowed and denied API requests, expired sessions, logout failures, and cache isolation after logout and account switching. Run these against the selected provider and backend; the Angular example alone does not demonstrate provider interoperability.

See the official guides for [Auth0](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow), [Keycloak](https://www.keycloak.org/docs/latest/server_admin/), [Supabase](https://supabase.com/docs/guides/auth/oauth-server), and [Spring Security SPA CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
