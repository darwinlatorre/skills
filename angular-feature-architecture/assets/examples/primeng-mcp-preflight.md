# PrimeNG 21: Button Preflight

This is an example of the evidence to collect, not proof that the current agent has a working MCP connection.

| Check | Example evidence |
| --- | --- |
| Registration | Local stdio server `primeng`: `npx -y @primeng/mcp@21.1.10` |
| Connection | Agent reports `primeng` connected and exposes callable tools. |
| Version | Resolved MCP package and documentation metadata both identify PrimeNG major 21. |
| Documentation probe | Button documentation returns the `primeng/button` import and `p-button` API. |
| Project dependency | `npm ls primeng --depth=0` reports an installed `primeng@21.x` in the target workspace. |

After a successful preflight, verify `ButtonModule`, the `label` and `type` inputs, and the `onClick` output. Import `ButtonModule` in the standalone component. This example shows a PrimeNG interactive control, Tailwind layout, and a local CSS rule:

```html
<div class="actions flex flex-col gap-3 sm:flex-row sm:justify-end">
  <p-button type="button" label="Save" (onClick)="save()" />
</div>
```

```css
.actions {
  min-inline-size: 0;
}
```

Change the button's theme through the PrimeNG preset's design tokens, not by overriding internal button selectors.

If tool discovery fails, report: “The `primeng` MCP was not accessible in this session. I did not consult it. I verified the Button API against the official tagged PrimeNG 21 source.” Use the last sentence only if that check was actually performed.
