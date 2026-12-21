# Signals and Data Flow

## Layer the state

Keep mutable state private and expose it read-only:

```ts
export class SelectionState {
  private readonly _selectedId = signal<string | null>(null);
  readonly selectedId = computed(() => this._selectedId());
  readonly hasSelection = computed(() => this.selectedId() !== null);

  select(id: string | null): void {
    this._selectedId.set(id);
  }
}
```

Rules:

- Prefix writable signals with `_` and expose `computed` projections. Consumers never call `.set()` on another owner's state.
- Use `signal<T>(initial)` with an explicit generic whenever `null` or a union is possible; do not rely on inference for nullable state.
- Derive with `computed` instead of keeping a second copy in sync.
- Keep local UI flags (`hasError`, `isPosting`, `wasSaved`) as component signals. Do not promote them to a service.
- Initialize from a stable external source only when it is the true owner. See [Angular Auth](../../angular-auth/references/session-and-permissions.md#session-lifecycle) for session-specific state.

## Component inputs

```ts
export class ProductCard {
  product = input.required<Product>();
}

export class Pagination {
  pages = input<number>(0);
  currentPage = input<number>(1);
  activePage = linkedSignal(this.currentPage);
  getPagesList = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));
}
```

- Use `input.required<T>()` for mandatory data and `input<T>(default)` for optional data. Never use `@Input()` in new code.
- Treat inputs as read-only. Derive from them with `computed`; never `.set()` an input.
- Use `linkedSignal(source)` for writable local state that must reset when the source changes, such as the active page following a route-driven `currentPage`.
- Use `viewChild.required<ElementRef>('ref')` for template references; the template owns the `#ref`.

## Connect local inputs to server state

- Use `toSignal(observable, { initialValue })` for route or query params. Read route and filter signals inside the `injectQuery` options callback so the key tracks them.
- Read query results and status directly. See [TanStack Query](../../angular-data-access/references/server-state-with-tanstack-query.md) for reads, writes, and migration.
- Use `effect()` for real external side effects, not to copy query data or trigger a fetch on every change.

## Observable composition

Compose pipelines with operators, not nested subscriptions:

| Need | Operator |
| --- | --- |
| Transform a response | `map` |
| Side effect such as logging | `tap` |
| Chain a second request from the first | `switchMap` |
| Run requests in parallel | `forkJoin` |
| Recover without throwing | `catchError` returning `of(fallback)` |
| Return an already-available value | `of(value)` |

Keep `.pipe(...)` readable: one operator per line, `tap` for effects, `map` for pure transformation.

## Naming

- Name query fields `<entity>Query`; name mutations by the action they perform.
- Name computed values as nouns (`user`, `isAdmin`, `getPagesList`), not as verbs.
- Do not encode "observable" in a signal name. Signals are called, not subscribed.
