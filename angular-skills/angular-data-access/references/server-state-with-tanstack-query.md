# Server State with TanStack Query

## Install and configure

```sh
npm install @tanstack/angular-query
```

Use the stable package and check its peer requirements against the target Angular version. In `app.config.ts`, keep existing providers and register one query client per application injector:

```ts
provideTanStackQuery(() => new QueryClient({
  defaultOptions: {
    mutations: { networkMode: 'always' },
    queries: { networkMode: 'always', refetchOnReconnect: true, staleTime: 60_000, retry: 1 },
  },
}))
```

`networkMode: 'always'` makes an offline request fail at once, so the user sees the error. It also turns off the refetch on reconnection, so enable that explicitly.

`staleTime` describes freshness, not eviction. Inactive entries are eligible for collection after `gcTime`. The `retry: 1` sample allows one retry after a failed read; tune retries for the API and do not blindly retry validation, authorization, or non-idempotent writes.

Use `provideHttpClient()` or `provideHttpClient(withInterceptors([...]))` if functional interceptors are needed. See the [app example](../assets/examples/app.config.ts) and [HTTP guidance](services-and-http.md#http-configuration).

## Keep queries with their feature

| Location | Responsibility |
| --- | --- |
| `products/dto/` | Write DTOs for POST and PATCH |
| `products/models/` | `Product`, its closed value sets, and `ProductListOptions` |
| `products/data-access/products-api.service.ts` | `HttpClient` calls, request mapping, and uploads; no cache |
| `products/data-access/products-query-keys.ts` | Cache key factory |
| `products/data-access/products.queries.ts` | Reusable `queryOptions` for reads |
| `products/data-access/products.mutations.ts` | `mutationOptions` for writes and invalidation |
| `store-front/pages/home-page/` | Pagination input, `injectQuery`, and rendering |

The page or form calls the feature's query or mutation options, which delegate to the HTTP service and then to Spring Boot. Keep URLs, methods, paging conventions, and DTOs aligned with the actual API. The examples use `limit`/`offset` and `PATCH`; adapt them rather than assuming Spring Boot implements that contract.

See [transport](../assets/examples/products-api.service.ts), [keys](../assets/examples/products-query-keys.ts), and [read options](../assets/examples/products.queries.ts).

## Reads, pagination, and local state

- Include every input that changes the response in the key. Normalize defaults once and use the same values for the key and request. Keep `id` and `slug` detail keys distinct.
- Read route, filter, and page signals inside the `injectQuery` callback. A new key selects a different cached entry or triggers a read. The [home page](../assets/examples/home-page.ts) converts a one-based UI page to an offset.
- Adapt body-only, one-response `HttpClient` Observables with `firstValueFrom` at the query boundary. That conversion alone does not cancel the HTTP request when a query becomes obsolete. If cancellation is required, bridge the query's `AbortSignal` to RxJS unsubscription.
- Render `data()`, `isPending()` or `isLoading()`, and `isError()` directly. Distinguish no data from an empty list and a background refresh error from an initial failure. Keep selection and other UI-only state in Angular Signals.
- Disable the detail query until an identifier exists. In create mode, use a local draft; do not send the sentinel `new` to the API or cache it as a product. See the [admin page](../assets/examples/product-admin-page.ts).

## Writes and invalidation

- Call `injectMutation` from an injection context; submit from the user action. See [Forms](../../angular-forms/SKILL.md) for input and feedback.
- Type mutation variables with the write DTO for each operation and preserve the service's response type. Reuse the HTTP normalization helper for query keys.
- Invalidate on success, not before the request. A prefix such as `productsQueryKeys.all` covers paginated lists and both detail lookup modes. Narrow it when the affected keys are known.
- Invalidation marks matches stale and normally refetches active queries. Return the invalidation promise to keep the mutation pending through those refetches. Navigate away from a deleted entity's detail view rather than treating its subsequent 404 as a failed delete.
- For a cancellable save, pass an `AbortSignal` as a mutation variable, call `throwIfAborted()` before sending, and unsubscribe on `abort`. Invalidate the lists after a cancellation too: the server may have saved already.
- See [Auth](../../angular-auth/references/session-and-permissions.md#session-lifecycle) for explicit session checks and the browser-only startup example.

See [create, update, and delete mutations](../assets/examples/products.mutations.ts) and the [save form](../../angular-forms/assets/examples/product-details.ts).

## Migration checks

1. Register the client without replacing existing router or HTTP providers.
2. Replace legacy resource observers and update their templates. Remove parallel service caches and manual cache writes.
3. Check paging, filtering, detail and create routes, each successful write's invalidation, and failed writes leaving the cache untouched.
