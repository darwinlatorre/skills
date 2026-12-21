# Services and HTTP

## Shape of a feature service

- Use `HttpClient` for transport, `inject()` in `private readonly` fields, and explicit return types such as `Observable<Product>` and `Observable<ProductsResponse>`. Provide the service at root unless it needs a narrower scope.
- Centralize URLs in `apiUrl` and `uploadUrl` using the canonical environment. Encode dynamic path segments individually with `encodeURIComponent()`.
- Keep existing list, detail, create, update, and delete operations. Reuse filter and pagination normalization for both HTTP parameters and query keys.
- Extract private helpers only for shared logic. Let HTTP errors reach the caller; do not swallow them in the service or repeat UI error handling there.
- Keep caches and invalidation in [TanStack Query](server-state-with-tanstack-query.md), not in the service. Limit refactors to the service and direct consumers; do not change the backend or add repositories or facades without a concrete need.

## Write DTOs and response models

Put the POST and PATCH allowlists in the owning feature's `dto/`. Use distinct `CreateProductDto` and `UpdateProductDto` contracts; reuse field types or a narrowed shape when the API permits. `Partial<Product>` also admits response-only fields, so do not use it as a write contract. TypeScript does not strip extra properties at runtime: build the outgoing payload from the allowed fields.

Keep `Product` and `ProductsResponse` in `interfaces/` when their shapes match the responses. Separate response DTOs from domain models only when an actual mapping or decoupling is needed. See the [example index](../assets/examples/README.md) for the sample contracts; verify the backend before reusing them.

## Compose writes with uploads

Accept `readonly File[]` at the service boundary; convert a DOM `FileList` in the UI. Use one private `withUploadedImages()` pipeline for create and update. Skip uploads when there are no files. Otherwise, use `forkJoin` for uploads and `switchMap` to send the resulting payload, including the returned names. Keep this logic in the service until it needs independent ownership.

For PATCH, verify the backend contract before changing image behavior:

| Payload | Meaning in the replacement-list example |
| --- | --- |
| `images` omitted | Leave existing images untouched. |
| `images: []` with no files | Clear the list only when explicitly requested and supported. |
| `images` with names, with or without files | Send the selected names plus successful upload results as the replacement list. |
| New files without `images` | Reject before uploading; the caller must supply the names to retain. Do not assume the backend appends. |

Check that a failed upload propagates its error and prevents the final write. Parallel uploads are not transactional; do not promise rollback or automatically retry a multi-step write unless the API provides that guarantee.

## HTTP configuration

Register cross-cutting behavior in `app.config.ts`, not per call:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(),
  ],
};
```

Use `provideHttpClient()` when there are no interceptors. Do not add `withFetch()`; it is deprecated in Angular 22, where Fetch is the default. Check older projects before removing a provider if they depend on Fetch-specific behavior. Keep existing router and app providers when adding the query client.

For session credentials and functional guards, read [Angular Auth](../../angular-auth/references/session-and-permissions.md).
