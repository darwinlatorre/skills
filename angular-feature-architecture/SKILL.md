---
name: angular-feature-architecture
description: "Trigger: Angular architecture, feature organization, routing, environments. Use feature boundaries and component co-location."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.0"
---

# Angular Feature Architecture

## Activation Contract

Apply when organizing Angular features, component ownership, routes, layouts, or environments, or when the user explicitly requests refactoring. Complement `angular-developer` for version-specific APIs and testing; do not duplicate it. This skill governs architecture and code organization, not visual styling or UX decisions. Combine it with design skills when needed.

## Hard Rules

- Inspect the installed Angular version and existing conventions before changing code.
- Organize by business capability or distinct application experience, not global technical folders.
- Give every component, page, and layout its own kebab-case folder; co-locate its TypeScript, external HTML, applicable styles, and tests.
- Create technical subfolders only when needed. Keep conventions consistent without generating empty structures.
- Keep reusable business elements in their owning feature; reserve `shared/` for business-neutral cross-feature reuse.
- Refactor existing code only when the user explicitly requests it, and only within that scope. Applying this skill or adding a feature does not authorize cleanup, moves, or restructuring of existing code. When requested, refactor incrementally and preserve URLs, behavior, and public contracts unless their change is authorized.
- Do not impose hexagonal layers, facades, or repositories without a concrete need.

## Decision Gates

| Situation | Action |
| --- | --- |
| Structure or ownership changes | Read [structure](references/structure-and-boundaries.md). |
| Navigation or shell changes | Read [routing](references/routing-and-layouts.md). |
| Configuration or environment changes | Read [environments](references/environment-configuration.md). |
| Existing explicit rules conflict | Surface the conflict before restructuring. |
| Request is analysis-only | Propose changes without modifying files. |

## Execution Steps

1. Inspect feature boundaries, consumers, routes, configuration, and relevant tests.
2. Identify the smallest authorized change and read the applicable references.
3. Add behavior checks before executable changes when a meaningful failing test exists.
4. Implement only the requested change. Move, extract, or restructure existing code only when refactoring is explicitly requested; then update imports, templates, tests, and affected documentation together.
5. Run focused checks and the applicable build. For environment changes, verify development and production selection. Report unavailable checks honestly.

## Output Contract

Return changed files, ownership decisions, preserved or approved contract changes, checks with observed results, and unresolved risks. Do not claim runtime verification from structural inspection alone.

## References

- [Structure and boundaries](references/structure-and-boundaries.md)
- [Routing and layouts](references/routing-and-layouts.md)
- [Environment configuration](references/environment-configuration.md)
