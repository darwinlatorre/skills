# Auth Examples

- [Auth service](auth.service.ts): same-origin cookie session restoration and confirmed logout.
- [Login page](login-page.ts) and [template](login-page.html): browser navigation to the backend's login entry point.
- [Auth routes](auth.routes.ts) and [admin guard](is-admin-guard.ts): lazy routes and permission checks.
- [App providers](../../../angular-data-access/assets/examples/app.config.ts): startup and a TanStack Query cache reset. The example requires the [backend contract](../../references/cookie-session-bff.md#browser-contract).
