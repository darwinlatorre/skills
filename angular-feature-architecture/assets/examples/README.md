# Example Assets

Compiling-shaped starting points derived from the reference implementation. Adapt names, payloads, and copy text; do not copy the sample API, currency, or language.

| Example | Shows | Read first |
| --- | --- | --- |
| `feature-folder-tree.txt` | Feature, page, and shared boundaries | `references/structure-and-boundaries.md` |
| `app.routes.ts` | Root composition and lazy feature groups | `references/routing-and-layouts.md` |
| `auth.routes.ts` | Feature route table, layout shell, default export | `references/routing-and-layouts.md` |
| `app.config.ts` | Router, HTTP, session initialization, and query client providers | `references/server-state-with-tanstack-query.md` |
| `product.interface.ts` | Entity, response wrapper, enums | `references/conventions-and-imports.md` |
| `imports.ts` | Import grouping and `type` modifiers | `references/conventions-and-imports.md` |
| `auth.service.ts` | Private session signals and public computed projections | `references/signals-and-data-flow.md` |
| `products.service.ts` | HTTP transport and upload pipeline | `references/services-and-http.md` |
| `products.keys.ts`, `products.queries.ts`, `products.mutations.ts` | Cache keys, reusable reads, writes, and invalidation | `references/server-state-with-tanstack-query.md` |
| `pagination.service.ts` | Query params as a signal | `references/signals-and-data-flow.md` |
| `home-page.ts` / `.html` | Reactive pagination with `injectQuery` | `references/server-state-with-tanstack-query.md` |
| `product-card.ts` / `.html` | Presentational component with `input.required` | `references/components-and-templates.md` |
| `product-carousel.ts` | `viewChild`, lifecycle, third-party widget | `references/components-and-templates.md` |
| `swiper-slider.ts` / `.html` | Swiper 14 slider: modules, CSS, breakpoints, cleanup | `references/components-and-templates.md` |
| `primeng-mcp-preflight.md` | PrimeNG 21 MCP checks and Button styling | `references/primeng-mcp.md` |
| `atomic-design-map.txt` | Atomic Design levels mapped to real folders | `references/components-and-templates.md` |
| `product-admin-page.ts` / `.html` | Route-driven detail query and local draft | `references/server-state-with-tanstack-query.md` |
| `product-details.ts` | Smart form component, computed, file input | `references/forms-and-validation.md` |
| `login-page.ts` | Reactive form, feedback signals, submit flow | `references/forms-and-validation.md` |
| `form-utils.ts` | Static patterns, error text, cross-field validator | `references/forms-and-validation.md` |
| `form-error-label.ts` / `.html` | Shared control-error renderer | `references/forms-and-validation.md` |
| `auth.interceptor.ts` | Functional interceptor | `references/services-and-http.md` |
| `is-admin-guard.ts` | Functional `canMatch` guard | `references/services-and-http.md` |

All examples are framework-only and contain no secrets. Replace every placeholder URL with the project's canonical environment value.
