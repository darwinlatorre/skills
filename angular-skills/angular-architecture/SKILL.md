---
name: angular-architecture
description: "Trigger: Angular feature structure, routing, layouts, environments, Signals. Organize Angular apps by feature and preserve route and state ownership."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.2.0"
---

# Angular Architecture

## Activation Contract

Use for feature boundaries, routing, layouts, build environments, and Angular Signals. Check the installed Angular version and existing conventions first.

## Hard Rules

- Organize by business capability or distinct experience. Reserve `shared/` for business-neutral reuse; create technical folders only when needed, and never a generic `utils/` in a feature.
- Import in one direction: app and `workspace/` → features → `core/` and `shared/`.
- Co-locate each component, page, or layout with its HTML, styles, and tests in its own kebab-case folder.
- Keep writable local Signals private and derive state with `computed`.
- Import only the canonical `environment`. Never treat browser configuration as secret.
- Preserve URLs and public contracts in structural work. Avoid speculative layers or unrelated moves.

## Decision Gates

| Need | Read |
| --- | --- |
| Feature ownership or file naming | [Boundaries](references/structure-and-boundaries.md) and [conventions](references/conventions-and-imports.md) |
| Routes, layouts, focus, or URL state | [Routing](references/routing-and-layouts.md) |
| Local or derived state | [Signals](references/signals-and-data-flow.md) |
| Server state or route permissions | [Data Access](../angular-data-access/SKILL.md) or [Auth](../angular-auth/SKILL.md), respectively |
| Build-time environment selection | [Environments](references/environment-configuration.md) |

## Execution Steps

1. Map owners, consumers, routes, and existing state before moving anything.
2. Apply the smallest authorized change; preserve co-location and import direction.
3. Verify affected imports, routes, builds, and environment selection as applicable.

## Output Contract

Report ownership decisions, moved files, preserved contracts, and observed checks.

## References

- [Reference implementation and source deviations](references/reference-implementation.md)
- [Example index](assets/examples/README.md)
