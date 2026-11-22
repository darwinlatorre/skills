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
| Lazy feature routes and default export | [routing](routing-and-layouts.md) | [`auth.routes.ts`](../assets/examples/auth.routes.ts), [`app.routes.ts`](../assets/examples/app.routes.ts) |
| Environment contract | [environments](environment-configuration.md) | [`../assets/environment/`](../assets/environment/) |
| Private signals plus computed | [signals](signals-and-data-flow.md) | [`auth.service.ts`](../assets/examples/auth.service.ts) |
| TanStack Query page state and mutations (added; replaces the source's resource and cache patterns) | [server state](server-state-with-tanstack-query.md) | [`home-page.ts`](../assets/examples/home-page.ts), [`products.mutations.ts`](../assets/examples/products.mutations.ts) |
| Route and query params as signals | [signals](signals-and-data-flow.md) | [`pagination.service.ts`](../assets/examples/pagination.service.ts) |
| Effect-driven redirect | [signals](signals-and-data-flow.md) | [`product-admin-page.ts`](../assets/examples/product-admin-page.ts) |
| HTTP service without a manual cache (adapted) | [services](services-and-http.md) | [`products.service.ts`](../assets/examples/products.service.ts) |
| Upload pipeline | [services](services-and-http.md) | [`products.service.ts`](../assets/examples/products.service.ts) |
| Functional interceptor | [services](services-and-http.md) | [`auth.interceptor.ts`](../assets/examples/auth.interceptor.ts) |
| Functional `canMatch` guard | [services](services-and-http.md) | [`is-admin-guard.ts`](../assets/examples/is-admin-guard.ts) |
| Presentational component | [components](components-and-templates.md) | [`product-card.ts`](../assets/examples/product-card.ts) + [`product-card.html`](../assets/examples/product-card.html) |
| Container page composition | [components](components-and-templates.md) | [`home-page.ts`](../assets/examples/home-page.ts) + [`home-page.html`](../assets/examples/home-page.html) |
| `viewChild` and lifecycle widget | [components](components-and-templates.md) | [`product-carousel.ts`](../assets/examples/product-carousel.ts) + [`product-carousel.html`](../assets/examples/product-carousel.html) |
| Third-party slider (Swiper) | [components](components-and-templates.md#swiper-for-carousels-and-sliders) | [`swiper-slider.ts`](../assets/examples/swiper-slider.ts) + [`swiper-slider.html`](../assets/examples/swiper-slider.html) |
| Atomic Design levels without folders (added) | [components](components-and-templates.md#atomic-design-as-a-philosophy-not-a-folder-tree) | [`atomic-design-map.txt`](../assets/examples/atomic-design-map.txt) |
| Interfaces and enums | [conventions](conventions-and-imports.md) | [`product.interface.ts`](../assets/examples/product.interface.ts) |
| Import grouping and `type` imports | [conventions](conventions-and-imports.md) | [`imports.ts`](../assets/examples/imports.ts) |
| Reactive form plus validators | [forms](forms-and-validation.md) | [`login-page.ts`](../assets/examples/login-page.ts) + [`form-utils.ts`](../assets/examples/form-utils.ts) |
| Error display component | [forms](forms-and-validation.md) | [`form-error-label.ts`](../assets/examples/form-error-label.ts) + [`form-error-label.html`](../assets/examples/form-error-label.html) |
| HTTP and router providers | [services](services-and-http.md) | [`app.config.ts`](../assets/examples/app.config.ts) |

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
