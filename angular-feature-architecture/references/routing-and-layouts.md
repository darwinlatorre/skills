# Routing and Layouts

## Assign route ownership

- Let root routes compose feature boundaries; keep each feature's internal route table beside that feature.
- Prefer lazy route groups at feature boundaries. Consider `loadComponent` for useful page-level splitting; do not lazily load every small component automatically.
- Distinguish a lazy feature route group from page-level lazy loading: eager imports inside that group do not split each page independently.
- Preserve existing URLs and navigation behavior during structural refactors unless their change is authorized.

## Create meaningful layouts

- Create a layout for a persistent shell shared by child routes, such as navigation, header, or sidebar, or for meaningful nested navigation.
- Render routed children through a router outlet.
- Give the layout its own folder under the owning feature's `layouts/`.
- Do not create a layout solely to wrap a single page with no persistent responsibility.

## Make matching and denial deliberate

- Use `pathMatch: 'full'` for empty-path redirects intended to match only the empty URL.
- Order specific static routes before overlapping parameter routes; keep wildcards last within their route scope.
- Define intended behavior for unknown URLs, absent sessions, and forbidden access. Do not invent new error pages without product agreement.
- Remember that `canMatch` returning `false` permits other matching routes to be considered. Return the Angular-version-supported redirect result when redirection is the intended behavior; do not navigate imperatively from a guard.
- Preserve existing guard semantics unless changing them is in scope.
- Never present frontend guards as sufficient authorization; the backend must enforce access.
- Choose hash or path routing according to hosting fallback support. Do not change the strategy during a folder-only refactor.

## Use the URL for shareable state

- Represent shareable filters, pagination, and sorting in query parameters when the feature requires them.
- Validate and normalize URL values according to existing business rules. Do not invent page sizes or filter policies.
- Preserve unrelated query parameters when updating feature-owned parameters.
- Verify direct links, refresh, and browser back/forward behavior for changed URL state.

## Verification

For routing changes, test the affected public paths, redirects, parameter precedence, fallback behavior, and applicable allowed/denied navigation. Verify layouts retain their shell while rendering child content. Run the applicable Angular build; report hosting behavior as unverified unless actually checked.
