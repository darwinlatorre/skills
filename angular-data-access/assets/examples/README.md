# Data Access Examples

- [App config](app.config.ts): HTTP, functional interceptors, and the query client.
- [Create DTO](create-product.dto.ts), [update DTO](update-product.dto.ts), and [response models](product.interface.ts): separate writes from response shapes. Place the DTO files in `products/dto/`.
- [HTTP service](products.service.ts): typed transport and shared uploads. This example assumes PATCH replaces `images` only when supplied; verify your API contract.
- [Keys](products.keys.ts), [queries](products.queries.ts), and [mutations](products.mutations.ts): feature-owned server state.
- [Home page](home-page.ts) and [template](home-page.html): reactive pagination.
- [Admin page](product-admin-page.ts) and [template](product-admin-page.html): detail lookup and local draft.
