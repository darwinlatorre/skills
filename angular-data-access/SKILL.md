---
name: angular-data-access
description: "Trigger: Angular HttpClient, TanStack Query, caching, pagination, mutations. Keep HTTP transport separate from feature-owned server state."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.0.2"
---

# Angular Data Access

## Activation Contract

Use for Angular HTTP services and server state, including pagination, query keys, and mutation invalidation.

## Hard Rules

- Use typed `HttpClient` services for transport. Keep keys, queries, and mutations in the owning feature's `queries/`, never `shared/`.
- Use TanStack Query as the server-state owner. Remove legacy resources and manual service caches from migrated flows; do not mirror query results in local Signals.
- Normalize request parameters once; include every response-changing input in the key. Invalidate affected queries only after a successful write.
- Do not use `withFetch()`; Angular 22+ defaults to Fetch. Use `withInterceptors()` only when functional interceptors are needed.

## Decision Gates

| Need | Read |
| --- | --- |
| HTTP setup, request composition, upload | [Services and HTTP](references/services-and-http.md) |
| Queries, cache policy, pagination, writes | [TanStack Query](references/server-state-with-tanstack-query.md) |
| Session requests or credential handling | [Auth](../angular-auth/SKILL.md) |

## Execution Steps

1. Check installed versions and confirm the actual backend contract.
2. Set up transport and query options, then bind pages or forms to query and mutation state.
3. Verify request parameters, distinct cache entries, loading and error states, and invalidation on success only.

## Output Contract

Report request and key changes, invalidation scope, and observed checks.

## References

- [Example index](assets/examples/README.md)
