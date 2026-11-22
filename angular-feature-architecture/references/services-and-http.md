# Services and HTTP

## Shape of a feature service

```ts
const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);

  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>();

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;
    const key = `${limit}-${offset}-${gender}`;

    if (this.productsCache.has(key)) {
      return of(this.productsCache.get(key)!);
    }
    return this.http
      .get<ProductsResponse>(`${baseUrl}/products`, { params: { limit, offset, gender } })
      .pipe(tap((resp) => this.productsCache.set(key, resp)));
  }
}
```

Rules:

- `@Injectable({ providedIn: 'root' })` unless the service is genuinely scoped to a route or component.
- Inject dependencies with `inject()`, assigned to a `private` field. Do not use constructor parameter properties in new code.
- Declare `const baseUrl = environment.baseUrl` once at module scope. Never inline the environment import inside methods.
- Declare a local `interface Options` above the class when a method takes more than one optional filter. Destructure with defaults in the signature body.
- Type every public method's return explicitly: `Observable<Product>`, `Observable<Product[]>`.
- Keep one service per business capability (`ProductsService`, `AuthService`, `PaginationService`), not one per screen.
- Name methods after intent: `getProducts`, `getProductBySlug`, `createProduct`, `updateProduct`, `uploadImages`.

## Cache deliberately

- Cache reads in a `Map<string, T>` keyed by the exact request shape (`${limit}-${offset}-${gender}`) or by identity (`slug`, `id`).
- Return `of(cachedValue)` on a hit; never re-issue the request.
- Write the cache inside `tap`, so it only stores successful responses.
- Provide one invalidation path (`updateProductCache`) and reuse it from every mutation. Do not patch cache entries inline in several methods.
- Use a typed sentinel constant for the "new entity" case instead of scattering `null` checks:

```ts
const emptyProduct: Product = { id: 'new', title: '', price: 0, /* ... */ } as Product;

getProductById(id: string): Observable<Product> {
  if (id === 'new') return of(emptyProduct);
  /* ... */
}
```

## Compose mutations

Build multi-step writes as one pipeline, not sequential subscriptions:

```ts
createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
  const currentImages = productLike.images ?? [];

  return this.uploadImages(imageFileList).pipe(
    map((imageNames) => ({ ...productLike, images: [...currentImages, ...imageNames] })),
    switchMap((payload) => this.http.post<Product>(`${baseUrl}/products`, payload)),
    tap((product) => this.updateProductCache(product)),
  );
}

uploadImages(images?: FileList): Observable<string[]> {
  if (!images) return of([]);
  return forkJoin(Array.from(images).map((file) => this.uploadImage(file)));
}
```

- Guard the empty case with `of([])` before building the parallel request.
- `forkJoin` for parallel uploads, `switchMap` to chain the next request, `tap` to update the cache.
- Pass the mapped payload forward. Do not build a value in `map` and then send the original argument in `switchMap`.

## HTTP configuration

Register cross-cutting behavior in `app.config.ts`, not per call:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
  ],
};
```

## Functional interceptors

```ts
export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const token = inject(AuthService).token();
  return next(req.clone({ headers: req.headers.append('Authorization', `Bearer ${token}`) }));
}
```

- Export a plain function, not a class implementing `HttpInterceptor`.
- `inject()` works inside the function body because it runs in an injection context.
- Return `next(...)`; clone the request rather than mutating it.

## Functional guards

```ts
export const isAdminGuard: CanMatchFn = async () => {
  const authService = inject(AuthService);
  await firstValueFrom(authService.checkStatus());
  return authService.isAdmin();
};
```

- Type the guard as `CanMatchFn` (or `CanActivateFn`) and export a `const`.
- `await firstValueFrom(...)` before reading a signal that the check populates.
- Prefer returning `false` over imperative navigation inside `canMatch`; navigation there is a side effect that fights route matching.
- A frontend guard is never authorization. The backend enforces access.
