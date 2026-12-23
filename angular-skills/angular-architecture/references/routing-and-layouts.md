# Routing and Layouts

## Assign route ownership

- Let root routes compose feature boundaries; keep each feature's internal route table beside that feature.
- Prefer lazy route groups at feature boundaries. Consider `loadComponent` for useful page-level splitting; do not lazily load every small component automatically.
- Distinguish a lazy feature route group from page-level lazy loading: eager imports inside that group do not split each page independently.
- Preserve existing URLs and navigation behavior during structural refactors unless their change is authorized.

## Create meaningful layouts

- Create a layout for a persistent shell shared by child routes, such as navigation, header, or sidebar, or for meaningful nested navigation.
- Render routed children through a router outlet.
- Give the layout its own folder: under `workspace/` when it contains the whole application, or under the owning experience's `layouts/`.
- Do not create a layout solely to wrap a single page with no persistent responsibility.

## Move the focus on navigation

The router leaves the focus on `body` when the page that had it is destroyed. In the layout, after a `NavigationEnd` that changes the path:

- Focus the new `h1` (`tabindex="-1"`), or `<main>` without one, with `preventScroll: true`.
- Skip the first load and changes of query parameters only, so a search field keeps the focus.
- Wait for open dialogs to close (`Dialog.afterAllClosed`), because they return the focus to their trigger.

## Make matching and denial deliberate

- Use `pathMatch: 'full'` for empty-path redirects intended to match only the empty URL.
- Order specific static routes before overlapping parameter routes; keep wildcards last within their route scope.
- Define intended behavior for unknown URLs, absent sessions, and forbidden access. Do not invent new error pages without product agreement.
- Preserve guard semantics unless changing them is in scope. See [Auth](../../angular-auth/references/session-and-permissions.md#route-access) for guard results and permissions.
- Choose hash or path routing according to hosting fallback support. Do not change the strategy during a folder-only refactor.

## Use the URL for shareable state

- Represent shareable filters, pagination, and sorting in query parameters when the feature requires them.
- Validate and normalize URL values according to existing business rules. Do not invent page sizes or filter policies.
- Preserve unrelated query parameters when updating feature-owned parameters.
- Verify direct links, refresh, and browser back/forward behavior for changed URL state.

## Verification

For routing changes, test the affected public paths, redirects, parameter precedence, fallback behavior, and applicable allowed/denied navigation. Verify layouts retain their shell while rendering child content. Run the applicable Angular build; report hosting behavior as unverified unless actually checked.
