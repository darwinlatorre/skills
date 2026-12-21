# PrimeNG 21 MCP Integration

Optional guide: load it only when the target project uses PrimeNG or the user requests it. For other libraries, follow [Component libraries](component-libraries.md).

Target Angular projects using PrimeNG 21, Tailwind CSS v4, and native CSS. Check the project's Angular version and dependency compatibility; do not change its major versions to satisfy a documentation tool.

## Mandatory preflight

Complete all five checks before relying on the `primeng` MCP:

1. Inspect the active agent's configuration. Verify `primeng` is registered, enabled, and resolves to the official `@primeng/mcp` package.
2. Check the current session's MCP status and tool discovery. Confirm that the connection is live and the tools are callable; a config entry alone does not prove this.
3. Check the resolved MCP package and its documentation target. Both must be on major **21**. Use version metadata from the active server when exposed (`get_version_info` on v21). Do not use `latest` or accept v22 documentation.
4. Call the discovered documentation tool for Button. Require an actual response with the component import, selector, or API metadata. A tool listing or status response alone is not enough.
5. From the target Angular workspace, check the **installed** version (for npm, `npm ls primeng --depth=0`). Require major **21**; a range in `package.json` alone is not proof.

If any check fails, report the specific problem and provide the applicable setup or correction instructions. Do not claim to have consulted the MCP or upgrade the project to PrimeNG 22. If documentation is still needed, use official sources verified to be for v21 and disclose the fallback. If the project's installed major is missing or different, report the mismatch before implementing against it.

## Mend a missing or mismatched setup

Register a local stdio server called `primeng` using the active agent's MCP configuration. For example, use command `npx` with arguments `["-y", "@primeng/mcp@21.1.10"]`, a published v21 release. Check that the runtime satisfies the pinned package's requirements, reload the agent session, and run the preflight again. If `primeng` is already registered with an unpinned command or a v22 package, replace that entry rather than adding a duplicate. Do not change the user's agent configuration without authorization.

If the project dependency is missing, confirm Angular compatibility and provide the project package manager's installation command (for example, `npm install primeng@21`). Do not silently downgrade or upgrade an existing installation.

## Verify the component before implementation

Use the validated `primeng` MCP as the primary source. Check the import, selector, inputs and their types or defaults, outputs and their payloads, and a relevant example. Use the live tool schema for arguments. If the MCP stops responding, disclose it and consult the official v21 docs or the corresponding tagged PrimeNG source; do not substitute the unversioned latest docs without checking their major.

- [PrimeNG v21 MCP README](https://github.com/primefaces/primeng/blob/21.1.10/packages/mcp/README.md)
- [PrimeNG v21 docs](https://v21.primeng.org/) and [tagged v21 source](https://github.com/primefaces/primeng/tree/21.1.10)

## Style by responsibility

| Need | Use |
| --- | --- |
| Interactive controls and widgets | PrimeNG 21; keep Swiper for the skill's dedicated carousel cases. |
| Layout, spacing, and responsive behavior | Tailwind CSS v4 utilities. |
| Theme and component appearance | PrimeNG design tokens in the theme preset. |
| Component-specific customization | Native, co-located `.css`; use documented styling hooks instead of internal DOM selectors. |

Do not introduce SCSS, Sass, Bootstrap, or PrimeFlex. See the [preflight and styling example](../assets/examples/primeng-mcp-preflight.md).
