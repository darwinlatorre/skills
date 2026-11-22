# Server State with TanStack Query

## Install and configure

```sh
npm install @tanstack/angular-query
```

Use the stable package and check its peer requirements against the target Angular version. In `app.config.ts`, keep existing providers and register one query client per application injector:

```ts
provideTanStackQuery(() => new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
}))
```

`staleTime` describes freshness, not eviction. Inactive entries are eligible for collection after `gcTime`. The `retry: 1` sample allows one retry after a failed read; tune retries for the API and do not blindly retry validation, authorization, or non-idempotent writes.

Use `provideHttpClient()` or `provideHttpClient(withInterceptors([...]))` if functional interceptors are needed. See the [app example](../assets/examples/app.config.ts) and [HTTP guidance](services-and-http.md#http-configuration).

## Keep queries with their feature

| Location | Responsibility |
| --- | --- |
| `products/interfaces/product.interface.ts` | DTOs and `ProductListOptions` |
| `products/services/products.service.ts` | `HttpClient` calls, request mapping, and uploads; no cache |
| `products/queries/products.keys.ts` | Cache key factory |
| `products/queries/products.queries.ts` | Reusable `queryOptions` for reads |
| `products/queries/products.mutations.ts` | `mutationOptions` for writes and invalidation |
| `store-front/pages/home-page/` | Pagination input, `injectQuery`, and rendering |

The page or form calls the feature's query or mutation options, which delegate to the HTTP service and then to Spring Boot. Keep URLs, methods, paging conventions, and DTOs aligned with the actual API. The examples use `limit`/`offset` and `PATCH`; adapt them rather than assuming Spring Boot implements that contract.

See [transport](../assets/examples/products.service.ts), [keys](../assets/examples/products.keys.ts), and [read options](../assets/examples/products.queries.ts).

## Reads, pagination, and local state

- Include every input that changes the response in the key. Normalize defaults once and use the same values for the key and request. Keep `id` and `slug` detail keys distinct.
- Read route, filter, and page signals inside the `injectQuery` callback. A new key selects a different cached entry or triggers a read. The [home page](../assets/examples/home-page.ts) converts a one-based UI page to an offset.
- Adapt body-only, one-response `HttpClient` Observables with `firstValueFrom` at the query boundary. That conversion alone does not cancel the HTTP request when a query becomes obsolete. If cancellation is required, bridge the query's `AbortSignal` to RxJS unsubscription.
- Render `data()`, `isPending()` or `isLoading()`, and `isError()` directly. Distinguish no data from an empty list and a background refresh error from an initial failure. Keep selection and other UI-only state in Angular Signals.
- Disable the detail query until an identifier exists. In create mode, use a local draft; do not send the sentinel `new` to the API or cache it as a product. See the [admin page](../assets/examples/product-admin-page.ts).

## Writes and invalidation

- Call `injectMutation` from an injection context; submit from the user action. Keep form fields and pending/error presentation in the form, not in the HTTP service.
- Invalidate on success, not before the request. A prefix such as `productKeys.all` covers paginated lists and both detail lookup modes. Narrow it when the affected keys are known.
- Invalidation marks matches stale and normally refetches active queries. Return the invalidation promise to keep the mutation pending through those refetches. Navigate away from a deleted entity's detail view rather than treating its subsequent 404 as a failed delete.
- Keep a session check that refreshes credentials out of automatic query refetches. Initialize it explicitly and preserve route guard behavior. The browser-only session example uses `localStorage`; do not copy that initializer into an SSR app without adapting session storage.

See [create, update, and delete mutations](../assets/examples/products.mutations.ts) and the [save form](../assets/examples/product-details.ts).

## Migration checks

1. Register the client without replacing existing router or HTTP providers.
2. Replace legacy resource observers and update their templates. Remove parallel service caches and manual cache writes.
3. Check paging, filtering, detail and create routes, each successful write's invalidation, and failed writes leaving the cache untouched.
