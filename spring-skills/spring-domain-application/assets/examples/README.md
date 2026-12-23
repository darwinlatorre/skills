# Domain and Application Examples

Package root `com.example.app.products`. Paths are relative to it.

| File | Original location | Shows |
| --- | --- | --- |
| [Product.java](Product.java) | `domain/model` | Always-valid aggregate, builder, factory, intention methods |
| [InvalidProductException.java](InvalidProductException.java) | `domain/exception` | Invariant violation carrying the field |
| [CreateProductUseCase.java](CreateProductUseCase.java), [ListProductsUseCase.java](ListProductsUseCase.java) | `application/port/in` | Inbound ports extending the shared contracts |
| [ProductRepositoryPort.java](ProductRepositoryPort.java) | `application/port/out` | Outbound port with documented exceptions |
| [CreateProductCommand.java](CreateProductCommand.java), [CreateProductHandler.java](CreateProductHandler.java) | `application/command/create` | Create slice returning the UUID |
| [UpdateProductCommand.java](UpdateProductCommand.java), [UpdateProductHandler.java](UpdateProductHandler.java) | `application/command/update` | Transactional read-modify-write that rejects an old version |
| [DeleteProductHandler.java](DeleteProductHandler.java) | `application/command/delete` | `boolean` port result to not-found |
| [GetProductHandler.java](GetProductHandler.java) | `application/query/get` | Lookup with `DEBUG` event |
| [ListProductsQuery.java](ListProductsQuery.java), [ListProductsHandler.java](ListProductsHandler.java) | `application/query/list` | Query record with the `Pageable`, its filters, and the sort allow-list |
| [ProductResult.java](ProductResult.java) | `application/query/result` | Output record with `from(domain)` |
| [InvalidProductQueryException.java](InvalidProductQueryException.java) | `application/exception` | Invalid query parameter carrying the field |
| [CommandHandler.java](CommandHandler.java), [QueryHandler.java](QueryHandler.java) | `com.example.app.shared.application.cqrs` | Shared use case contracts |
