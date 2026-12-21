---
name: angular-ui
description: "Trigger: Angular components, UI component libraries, Tailwind CSS v4, Atomic Design, Swiper. Compose feature UI with native CSS and verified component APIs."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.1.0"
---

# Angular UI

## Activation Contract

Use for Angular component composition, templates, UI component libraries, Tailwind CSS v4, and carousels.

## Hard Rules

- Give presentational components read-only inputs; keep feature HTTP out of them.
- Apply Atomic Design to composition only. Never organize directories as atoms, molecules, or organisms.
- Never impose a component library. Use the one installed in the project or the one the user requests; without one, use accessible native elements.
- Verify component APIs against documentation for the installed major version before implementation and disclose the source. Never change a library's major version automatically.
- Use Tailwind v4 for layout and spacing and native CSS for local styling. Never introduce SCSS or Sass; in an existing project that already uses them, keep its format. Do not add a CSS framework that duplicates Tailwind unless requested.
- When the project uses PrimeNG, complete the [PrimeNG 21 MCP preflight](references/primeng-mcp.md) before relying on it.
- Use Swiper v14 for carousels and sliders; import only the modules and CSS in use and clean up the instance.

## Decision Gates

| Need | Read |
| --- | --- |
| Component, template, pipe, or composition | [Components and templates](references/components-and-templates.md) |
| Component file placement | [Architecture](../angular-architecture/references/structure-and-boundaries.md#co-locate-components) |
| Library choice, API verification, or styling | [Component libraries](references/component-libraries.md) |
| Project uses PrimeNG, or the user requests it | [PrimeNG 21 MCP](references/primeng-mcp.md) |
| Carousel or slider | [Swiper](references/components-and-templates.md#swiper-for-carousels-and-sliders) |

## Execution Steps

1. Inspect installed versions, the component library in use, and component boundaries; validate documentation sources.
2. Implement the component within its owning feature.
3. Verify rendering, interactions, responsive behavior, and keyboard access as applicable.

## Output Contract

Report component choices, documentation source, and observed UI checks or limitations.

## References

- [Example index](assets/examples/README.md)
