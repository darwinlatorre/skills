---
name: angular-feature-architecture
description: "Trigger: Angular feature architecture, TanStack Query, signals, HttpClient, PrimeNG MCP. Use feature boundaries and co-located code conventions."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.4.0"
---

# Angular Feature Architecture

## Activation Contract

Apply to Angular feature ownership, routes, environments, services, state, forms, naming, and PrimeNG integration. Use `angular-developer` for version-specific APIs and testing.

## Hard Rules

- Inspect the installed Angular version and existing conventions before changing code.
- Organize by business capability or distinct application experience, not global technical folders.
- Give every component, page, and layout its own kebab-case folder with its TypeScript, HTML, styles, and tests.
- Create technical subfolders only when their contents justify them.
- Keep business elements in their owning feature; reserve `shared/` for business-neutral reuse.
- Apply Atomic Design as a philosophy of small units composed upward. Never create global `atoms/`, `molecules/`, or `organisms/` folders.
- Use Swiper v14 for carousels and sliders; register modules and import only the CSS used.
- For the PrimeNG 21 stack, validate its MCP before use and verify component APIs there before coding. Use PrimeNG tokens, Tailwind CSS v4 utilities, and native CSS; never add Sass, Bootstrap, or PrimeFlex.
- Use `HttpClient` services for transport and feature-owned `queries/` for TanStack Query keys, reads, and mutations. Never put business queries in `shared/`.
- Replace legacy resources and manual service caches for migrated server state. Read TanStack Query signals directly; do not mirror them.
- Use Angular Signals for local state and `input()` for read-only component data.
- Do not use `withFetch()`; Angular 22+ defaults to Fetch. Add functional interceptors with `withInterceptors()` only when needed.
- Name files by artifact: `<name>.service.ts`, `<name>.interface.ts`, `<name>-pipe.ts`, `<name>-guard.ts`, `<name>.routes.ts`. Never `.component.ts`.
- One entity per `interface`, no `I` prefix, no class for a data shape.
- Never import an environment variant; import only the canonical `environment`.
- Refactor existing code only when the user explicitly requests it, and only within that scope.
- Do not impose hexagonal layers, facades, or repositories without a concrete need.

## Decision Gates

| Situation | Action |
| --- | --- |
| Structure, ownership, or folder boundaries | Read [structure](references/structure-and-boundaries.md). |
| Navigation or shell | Read [routing](references/routing-and-layouts.md). |
| Configuration or environment | Read [environments](references/environment-configuration.md). |
| Local state, `computed`, `effect`, route params | Read [signals](references/signals-and-data-flow.md). |
| Server state, keys, pagination, mutations, invalidation | Read [TanStack Query](references/server-state-with-tanstack-query.md). |
| Service, HTTP call, guard, interceptor | Read [services and HTTP](references/services-and-http.md). |
| Component, template, pipe, composition, atomicity | Read [components and templates](references/components-and-templates.md). |
| PrimeNG component, MCP setup, or theming | Read [PrimeNG 21 MCP](references/primeng-mcp.md). |
| Carousel, slider, or touch gallery | Read [Swiper](references/components-and-templates.md#swiper-for-carousels-and-sliders). |
| Interfaces, enums, file names, imports | Read [conventions and imports](references/conventions-and-imports.md). |
| Reactive forms, validators, error display | Read [forms and validation](references/forms-and-validation.md). |
| Source pattern or its known defects | Read [reference implementation](references/reference-implementation.md). |
| Existing explicit rules conflict | Surface the conflict before restructuring. |
| Request is analysis-only | Propose changes without modifying files. |

## Execution Steps

1. Inspect feature boundaries, consumers, routes, configuration, and relevant tests.
2. Identify the smallest authorized change and read the applicable references.
3. Add behavior checks before executable changes when a meaningful failing test exists.
4. Implement only the requested change, matching house conventions for signals, services, interfaces, imports, and file names. Restructure existing code only when refactoring is requested.
5. Run focused checks and the applicable build. For environment changes, verify development and production selection. Report unavailable checks honestly.

## Output Contract

Return changed files, ownership and convention decisions, preserved contract changes, checks with observed results, and unresolved risks. Do not claim runtime verification from structural inspection alone.

## References

- [Structure and boundaries](references/structure-and-boundaries.md)
- [Routing and layouts](references/routing-and-layouts.md)
- [Environment configuration](references/environment-configuration.md)
- [Signals and data flow](references/signals-and-data-flow.md)
- [TanStack Query server state](references/server-state-with-tanstack-query.md)
- [Services and HTTP](references/services-and-http.md)
- [Components and templates](references/components-and-templates.md)
- [PrimeNG 21 MCP](references/primeng-mcp.md)
- [Conventions and imports](references/conventions-and-imports.md)
- [Forms and validation](references/forms-and-validation.md)
- [Reference implementation](references/reference-implementation.md)
- [Example assets](assets/examples/README.md)
