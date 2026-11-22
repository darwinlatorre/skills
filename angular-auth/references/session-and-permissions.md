# Session and Permissions

## Session lifecycle

- Keep user feedback in the page and the current user and session transitions in the session service. The backend owns the credentials.
- Bootstrap explicitly with the [application configuration example](../../angular-data-access/assets/examples/app.config.ts). The [Auth service](../assets/examples/auth.service.ts) distinguishes an anonymous session from an unavailable API.
- Use the provider's login UI through the [login entry point](../assets/examples/login-page.html). Clear private UI data and caches after confirmed logout and whenever the account changes.

## Route access

- Use functional `CanMatchFn` or `CanActivateFn` guards. Revalidate the session before checking protected navigation; do not rely on the startup snapshot. Wire the [admin guard](../assets/examples/is-admin-guard.ts) with unguarded `/auth/login`, `/forbidden`, and `/session-unavailable` routes or adapt those destinations.
- `canMatch` returning `false` lets the router consider other routes. If the contract requires redirection, return the router's supported redirect result; do not call `navigate()` inside the guard.
- Preserve the distinction between missing sessions and denied permissions. Verify protected API requests independently: an Angular guard is not backend authorization.

## Credential transport

Use same-origin relative API URLs and the [cookie and CSRF contract](cookie-session-bff.md). Do not copy provider credentials into Angular or add a Bearer interceptor to this flow. Unrelated functional interceptors may still use `withInterceptors()`; never send or log credentials outside their intended trust boundary.
