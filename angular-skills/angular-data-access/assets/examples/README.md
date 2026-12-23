# Data Access Examples

- [App config](app.config.ts): HTTP, functional interceptors, and the query client.
- [Create DTO](create-product.dto.ts), [update DTO](update-product.dto.ts), and models ([product](product.interface.ts), [response](products-response.interface.ts), [list options](product-list-options.interface.ts), [gender](gender.type.ts), [size](size.type.ts)): separate writes from response shapes. DTOs go in `products/dto/` and models in `products/models/`.
- [HTTP service](products-api.service.ts): typed transport and shared uploads. This example assumes PATCH replaces `images` only when supplied; verify your API contract.
- [Keys](products-query-keys.ts), [queries](products.queries.ts), and [mutations](products.mutations.ts): feature-owned server state, beside the service in `products/data-access/`.
- [Home page](home-page.ts) and [template](home-page.html): reactive pagination.
- [Admin page](product-admin-page.ts) and [template](product-admin-page.html): detail lookup and local draft.
