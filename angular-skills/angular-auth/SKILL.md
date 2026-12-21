---
name: angular-auth
description: "Trigger: Angular auth, cookie sessions, OIDC, login, guards, permissions. Keep provider credentials on the backend and session state in Angular."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.1.1"
---

# Angular Auth

## Activation Contract

Use for sign-in, session lifecycle, functional guards, credential interceptors, and route permissions. Start from the application's existing session contract.

## Hard Rules

- Keep session state in its owning service; expose read-only Signals. Execute startup, login, logout, and credential refresh explicitly through that service, not through TanStack Query.
- Use functional guards for navigation. Verify the session before evaluating permissions; distinguish unauthenticated users from signed-in users without permission.
- Enforce authentication and authorization on the backend. Client guards and role-based rendering only control navigation and presentation.
- For cookie sessions, prefer a same-origin backend for frontend (BFF). Keep provider credentials server-side, enable CSRF, and never add a browser Bearer token or persist credentials in web storage.

## Decision Gates

| Need | Read |
| --- | --- |
| Login, initialization, or logout | [Session and permissions](references/session-and-permissions.md#session-lifecycle) |
| Cookies, CSRF, or identity provider selection | [Cookie session BFF](references/cookie-session-bff.md) |
| Social sign-in or account linking | [Social login and account linking](references/social-login-and-linking.md) |
| Password change or account recovery | [Account management and recovery](references/account-management-and-recovery.md) |
| Guard, permissions, or denial | [Route access](references/session-and-permissions.md#route-access) |
| Credential interceptor | [Credential transport](references/session-and-permissions.md#credential-transport) |
| Login fields, validation, or feedback | [Forms](../angular-forms/SKILL.md) |

## Execution Steps

1. Identify session states, protected routes, and the backend authorization rules.
2. Preserve redirect and denial semantics.
3. Verify signed-out, allowed, and denied paths, and check credential handling against the API contract.

## Output Contract

Report session and route behavior, backend assumptions, and observed checks. Never expose tokens in output.

## References

- [Example index](assets/examples/README.md)
