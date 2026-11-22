---
name: angular-ui
description: "Trigger: Angular components, PrimeNG 21 MCP, Tailwind CSS v4, Atomic Design, Swiper. Compose feature UI with native CSS and verified component APIs."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.0.1"
---

# Angular UI

## Activation Contract

Use for Angular component composition, templates, PrimeNG 21, Tailwind CSS v4, and carousels.

## Hard Rules

- Give presentational components read-only inputs; keep feature HTTP out of them.
- Apply Atomic Design to composition only. Never organize directories as atoms, molecules, or organisms.
- Complete the PrimeNG 21 MCP preflight before relying on it. Verify component APIs there before implementation; disclose a fallback to official v21 sources. Never upgrade to v22 automatically.
- Use PrimeNG 21 for interactive widgets and theme tokens, Tailwind v4 for layout and spacing, and native CSS for local styling. Do not introduce SCSS, Sass, Bootstrap, or PrimeFlex.
- Use Swiper v14 for carousels and sliders; import only the modules and CSS in use and clean up the instance.

## Decision Gates

| Need | Read |
| --- | --- |
| Component, template, pipe, or composition | [Components and templates](references/components-and-templates.md) |
| Component file placement | [Architecture](../angular-architecture/references/structure-and-boundaries.md#co-locate-components) |
| PrimeNG setup, APIs, or theme | [PrimeNG 21 MCP](references/primeng-mcp.md) |
| Carousel or slider | [Swiper](references/components-and-templates.md#swiper-for-carousels-and-sliders) |

## Execution Steps

1. Inspect installed versions and component boundaries; validate documentation sources.
2. Implement the component within its owning feature.
3. Verify rendering, interactions, responsive behavior, and keyboard access as applicable.

## Output Contract

Report component choices, documentation source, and observed UI checks or limitations.

## References

- [Example index](assets/examples/README.md)
