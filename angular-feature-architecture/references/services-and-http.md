# Services and HTTP

## Shape of a feature service

```ts
const baseUrl = environment.baseUrl;

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);

  getProducts(options: ProductListOptions = {}): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${baseUrl}/products`, {
      params: normalizeProductListOptions(options),
    });
  }
}
```

Rules:

- `@Injectable({ providedIn: 'root' })` unless the service is genuinely scoped to a route or component.
- Inject dependencies with `inject()`, assigned to a `private` field. Do not use constructor parameter properties in new code.
- Declare `const baseUrl = environment.baseUrl` once at module scope. Never inline the environment import inside methods.
- Keep shared request types in the feature's `interfaces/`. Use the same normalization for HTTP parameters and cache keys.
- Type every public method's return explicitly: `Observable<Product>`, `Observable<Product[]>`.
- Keep one service per business capability (`ProductsService`, `AuthService`, `PaginationService`), not one per screen.
- Name methods after intent: `getProducts`, `getProductBySlug`, `createProduct`, `updateProduct`, `uploadImages`.

Keep the product service free of query cache reads, writes, and invalidation. See [TanStack Query](server-state-with-tanstack-query.md) for those responsibilities and the local draft used by create routes.

## Compose mutations

Build multi-step writes as one pipeline, not sequential subscriptions:

```ts
createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
  const currentImages = productLike.images ?? [];

  return this.uploadImages(imageFileList).pipe(
    map((imageNames) => ({ ...productLike, images: [...currentImages, ...imageNames] })),
    switchMap((payload) => this.http.post<Product>(`${baseUrl}/products`, payload)),
  );
}

uploadImages(images?: FileList): Observable<string[]> {
  if (!images?.length) return of([]);
  return forkJoin(Array.from(images).map((file) => this.uploadImage(file)));
}
```

- Guard the empty case with `of([])` before building the parallel request.
- Use `forkJoin` for parallel uploads and `switchMap` to send the final request. Invalidate only from the mutation's success handler.
- Pass the mapped payload forward. Do not build a value in `map` and then send the original argument in `switchMap`.

## HTTP configuration

Register cross-cutting behavior in `app.config.ts`, not per call:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

Use `provideHttpClient()` when there are no interceptors. Do not add `withFetch()`; it is deprecated in Angular 22, where Fetch is the default. Check older projects before removing a provider if they depend on Fetch-specific behavior. Keep existing router and app providers when adding the query client.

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
