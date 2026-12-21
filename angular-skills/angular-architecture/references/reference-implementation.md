# Reference Implementation

## Source

- Repository: `https://github.com/darwinlatorre/angular-teslo-shop`
- Analyzed tree: `src/` at `main`
- Stack observed: Angular 21, signals-first, `rxResource`, standalone components, Tailwind CSS + daisyUI, Vitest, RxJS 7.8.
- Scope of extraction: code organization and authoring conventions only. Product behavior, styling, and the external API were not reproduced.

This skill's conventions are derived from that repository. It is a real, evolving codebase, not a specification: extract the pattern, not every line. The deviations below are recorded so they are not copied.

Rows marked **added** are deliberate extensions of this skill, not patterns observed in the source repository.

## Pattern to file map

| Pattern | Reference | Example asset |
| --- | --- | --- |
| Feature folder and atomicity | [structure](structure-and-boundaries.md) | [`feature-folder-tree.txt`](../assets/examples/feature-folder-tree.txt) |
| Lazy feature routes and default export | [routing](routing-and-layouts.md) | [`auth.routes.ts`](../../angular-auth/assets/examples/auth.routes.ts), [`app.routes.ts`](../assets/examples/app.routes.ts) |
| Environment contract | [environments](environment-configuration.md) | [`../assets/environment/`](../assets/environment/) |
| Private signals plus computed | [signals](signals-and-data-flow.md) | [`auth.service.ts`](../../angular-auth/assets/examples/auth.service.ts) |
| TanStack Query page state and mutations (added; replaces the source's resource and cache patterns) | [server state](../../angular-data-access/references/server-state-with-tanstack-query.md) | [`home-page.ts`](../../angular-data-access/assets/examples/home-page.ts), [`products.mutations.ts`](../../angular-data-access/assets/examples/products.mutations.ts) |
| Route and query params as signals | [signals](signals-and-data-flow.md) | [`pagination.service.ts`](../assets/examples/pagination.service.ts) |
| Route-driven detail with a local draft (adapted) | [server state](../../angular-data-access/references/server-state-with-tanstack-query.md) | [`product-admin-page.ts`](../../angular-data-access/assets/examples/product-admin-page.ts) |
| HTTP service without a manual cache and upload pipeline (adapted) | [services](../../angular-data-access/references/services-and-http.md) | [`products.service.ts`](../../angular-data-access/assets/examples/products.service.ts) |
| Functional interceptor and `canMatch` guard | [Angular Auth](../../angular-auth/references/session-and-permissions.md) | [Auth examples](../../angular-auth/assets/examples/README.md) |
| Presentational and container components, Swiper, and Atomic Design | [components](../../angular-ui/references/components-and-templates.md) | [UI examples](../../angular-ui/assets/examples/README.md), [container page](../../angular-data-access/assets/examples/home-page.ts) |
| Component library choice and Tailwind CSS v4 (added; PrimeNG 21 MCP optional) | [Component libraries](../../angular-ui/references/component-libraries.md), [PrimeNG](../../angular-ui/references/primeng-mcp.md) | [Preflight example](../../angular-ui/assets/examples/primeng-mcp-preflight.md) |
| Interfaces and enums | [conventions](conventions-and-imports.md) | [`product.interface.ts`](../../angular-data-access/assets/examples/product.interface.ts) |
| Import grouping and `type` imports | [conventions](conventions-and-imports.md) | [`imports.ts`](../assets/examples/imports.ts) |
| Reactive form, validators, and error renderer | [forms](../../angular-forms/references/forms-and-validation.md) | [Forms examples](../../angular-forms/assets/examples/README.md) |
| HTTP and router providers | [services](../../angular-data-access/references/services-and-http.md) | [`app.config.ts`](../../angular-data-access/assets/examples/app.config.ts) |

## Observed deviations — do not copy

| Deviation | Where | Correct behavior |
| --- | --- | --- |
| Imports `environment.development` in application code | `products.service.ts`, `product-image-pipe.ts` | Import the canonical `environment`. |
| Builds `updatedProduct` in `map` but posts `productLike` in `switchMap`, dropping uploaded images | `ProductsService.createProduct` | Pass the mapped payload to the request. |
| Injects `Router` in a guard and never uses it | `isAdminGuard` | Remove the unused injection. |
| Reads `lastAuthCheck` and never uses it | `AuthService.checkStatus` | Remove it or implement the intended expiry. |
| Route component repeated for every page inside a lazy group, no `loadComponent` | feature route files | Acceptable; add `loadComponent` only when page-level splitting is measured as useful. |
| `Observable<Boolean>` with a boxed type | `AuthService` | Use `Observable<boolean>`. |
| Resource name typo `productsResourse$` | several pages | Name TanStack observers `<entity>Query`. |
| No per-component `.spec.ts`; only `app.spec.ts` | whole `src/` | Add a spec for each new behavior; absence in the source is not a convention. |
| Form error label lives under `shared/components/pagination/` | `shared/` | It is not pagination-specific; place it directly under `shared/components/`. |

## How to use this reference

1. Pick the pattern that matches the change, and read its reference document.
2. Open the example asset for a compiling-shaped starting point.
3. Adapt names and payloads to the target feature. Do not copy the reference API, currency, or copy text.
4. If the target project contradicts a convention here, follow the target project and surface the conflict rather than silently rewriting it.
