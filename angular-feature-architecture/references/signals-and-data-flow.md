# Signals and Data Flow

## Layer the state

Keep mutable state private and expose it read-only:

```ts
type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _authStatus = signal<AuthStatus>('checking');
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(localStorage.getItem('token'));

  authStatus = computed(() => {
    if (this._authStatus() === 'checking') return 'checking';
    if (this._user()) return 'authenticated';
    return 'not-authenticated';
  });
  user = computed<User | null>(() => this._user());
  token = computed<string | null>(() => this._token());
  isAdmin = computed(() => this._user()?.roles.includes('admin') ?? false);
}
```

Rules:

- Prefix writable signals with `_` and expose `computed` projections. Consumers never call `.set()` on another owner's state.
- Use `signal<T>(initial)` with an explicit generic whenever `null` or a union is possible; do not rely on inference for nullable state.
- Derive with `computed` instead of keeping a second copy in sync. A status enum that can be derived from the user must be derived.
- Keep local UI flags (`hasError`, `isPosting`, `wasSaved`) as component signals. Do not promote them to a service.
- Initialize from a stable external source only when it is the real source (`localStorage.getItem('token')`), and write back on the same transitions.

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

## Load async data with `rxResource`

`rxResource` is the house pattern for server state:

```ts
export class GenderPage {
  route = inject(ActivatedRoute);
  paginationService = inject(PaginationService);
  productsService = inject(ProductsService);

  gender = toSignal(this.route.params.pipe(map(({ gender }) => gender)));

  productsResourse$ = rxResource({
    params: () => ({ page: this.paginationService.currentPage() - 1, gender: this.gender() }),
    stream: ({ params }) =>
      this.productsService.getProducts({ offset: params.page * 9, gender: params.gender }),
  });
}
```

- `params` returns a plain object of everything the request depends on. When any field changes, the resource reloads.
- `stream` receives `{ params }` and returns an `Observable`. Put mapping and defaults inside the service, not the resource.
- Read results in the template through the resource, never through a duplicate signal:

```html
@for (product of productsResourse$.value()?.products; track $index) {
  <product-card [product]="product" />
} @empty {
  <p>No hay productos disponibles</p>
}
```

- Use `error()` and `isLoading()` for failure and pending UI. Do not mirror them into extra signals.
- `toSignal(observable, { initialValue })` converts route params, query params, or any finite observable into a signal. Use `initialValue` whenever the template renders before the first emission.
- Use `effect()` only for side effects that must react to signals, such as redirecting on a resource error:

```ts
redirectEffect = effect(() => {
  if (this.productResource.error()) {
    this.router.navigate(['/admin/products']);
  }
});
```

- Use `firstValueFrom(observable)` when an imperative flow must await one emission: submit handlers, guards, and route decisions. Do not `subscribe()` inside a component to feed state a signal or resource already owns.

## Observable composition

Compose pipelines with operators, not nested subscriptions:

| Need | Operator |
| --- | --- |
| Transform a response | `map` |
| Side effect such as caching or logging | `tap` |
| Chain a second request from the first | `switchMap` |
| Run requests in parallel | `forkJoin` |
| Recover without throwing | `catchError` returning `of(fallback)` |
| Return an already-available value | `of(value)` |

Keep `.pipe(...)` readable: one operator per line, `tap` for effects, `map` for pure transformation.

## Naming

- Name a resource `<entity>Resource` or `<entity>Resource$`; pick one and keep it consistent within the file.
- Name computed values as nouns (`user`, `isAdmin`, `getPagesList`), not as verbs.
- Do not encode "observable" in a signal name. Signals are called, not subscribed.
