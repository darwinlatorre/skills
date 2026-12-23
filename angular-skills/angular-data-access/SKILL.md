---
name: angular-data-access
description: "Trigger: Angular HttpClient, write DTOs, uploads, TanStack Query, mutations. Keep transport and feature-owned server state separate."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.3.0"
---

# Angular Data Access

## Activation Contract

Use for Angular HTTP services and server state, including pagination, query keys, and mutation invalidation.

## Hard Rules

- Use typed `HttpClient` services for transport and request transformations. Use explicit write DTOs matching the API; reuse response models when their shape already matches.
- Preserve PATCH semantics: omission is not an empty value. Verify the contract before changing upload or replacement behavior.
- Keep the HTTP service, keys, queries, and mutations together in the owning feature's `data-access/`, never `shared/`. Do not split it into subfolders until the number of files requires it.
- Use TanStack Query as the server-state owner. Remove legacy resources and manual service caches from migrated flows; do not mirror query results in local Signals.
- Normalize request parameters once; include every response-changing input in the key. Invalidate affected queries only after a successful write.
- Set `networkMode: 'always'`. The default pauses offline requests and sends them on reconnection, even abandoned saves.
- Do not use `withFetch()`; Angular 22+ defaults to Fetch. Use `withInterceptors()` only when functional interceptors are needed.

## Decision Gates

| Need | Read |
| --- | --- |
| HTTP setup, write DTOs, PATCH, uploads | [Services and HTTP](references/services-and-http.md) |
| Queries, cache policy, pagination, writes | [TanStack Query](references/server-state-with-tanstack-query.md) |
| Session requests or credential handling | [Auth](../angular-auth/SKILL.md) |

## Execution Steps

1. Check installed versions and confirm the actual backend contract.
2. Update transport and its direct consumers. Do not add repositories or facades without a concrete need.
3. Verify request bodies, errors, cache keys, and invalidation on success only.

## Output Contract

Report request and key changes, invalidation scope, and observed checks.

## References

- [Example index](assets/examples/README.md)
