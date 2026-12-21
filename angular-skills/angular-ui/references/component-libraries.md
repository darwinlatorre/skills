# Component Libraries

The skill does not prescribe a component library. Adapt the feature structure to whichever library the project uses or the user requests.

## Choose the library

- Use the component library already installed in the target workspace. Check `package.json` and the installed version (for npm, `npm ls <package> --depth=0`).
- Add or replace a library only when the user requests it. Do not add a second component library to a project without a request.
- Without a component library, build controls from accessible native elements (`button`, `input`, `select`, `dialog`) styled with Tailwind CSS v4 and native CSS.
- When the library has a dedicated guide, follow it as well: [PrimeNG 21 MCP](primeng-mcp.md).

## Verify the API before implementation

- Verify the import, selector, inputs, outputs, and a relevant example against documentation for the **installed** major version.
- Prefer the library's MCP server when one is registered and responds; otherwise use the official versioned docs or tagged source. Disclose which source was used.
- Never upgrade or downgrade a library's major version automatically. Report a mismatch between the installed and documented versions before implementing.

## Style by responsibility

| Need | Use |
| --- | --- |
| Interactive controls and widgets | The project's component library, or native elements when there is none. Keep Swiper for the skill's dedicated carousel cases. |
| Layout, spacing, and responsive behavior | Tailwind CSS v4 utilities. |
| Theme and component appearance | The library's documented theming mechanism, such as design tokens or CSS variables. |
| Component-specific customization | Native, co-located `.css`; use documented styling hooks instead of internal DOM selectors. |

Never introduce SCSS or Sass: new projects use only Tailwind CSS v4 and native CSS. In an existing project that already uses SCSS or Sass, keep its format and do not migrate unless requested. Do not add a CSS framework that duplicates Tailwind, such as Bootstrap utilities or PrimeFlex, unless the user requests it.
