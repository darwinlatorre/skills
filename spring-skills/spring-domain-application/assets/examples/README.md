# Domain and Application Examples

Package root `com.example.app.products`. Paths are relative to it.

| File | Original location | Shows |
| --- | --- | --- |
| [Product.java](Product.java) | `domain/model` | Always-valid aggregate, builder, factory, intention methods |
| [InvalidProductException.java](InvalidProductException.java) | `domain/exception` | Invariant violation carrying the field |
| [CreateProductUseCase.java](CreateProductUseCase.java), [ListProductsUseCase.java](ListProductsUseCase.java) | `application/port/in` | Inbound ports |
| [ProductRepositoryPort.java](ProductRepositoryPort.java) | `application/port/out` | Outbound port with documented exceptions |
| [CreateProductCommand.java](CreateProductCommand.java), [CreateProductHandler.java](CreateProductHandler.java) | `application/command/create` | Create slice returning the UUID |
| [UpdateProductCommand.java](UpdateProductCommand.java), [UpdateProductHandler.java](UpdateProductHandler.java) | `application/command/update` | Transactional read-modify-write |
| [DeleteProductHandler.java](DeleteProductHandler.java) | `application/command/delete` | `boolean` port result to not-found |
| [GetProductHandler.java](GetProductHandler.java) | `application/query/get` | Lookup with `DEBUG` event |
| [ListProductsQuery.java](ListProductsQuery.java), [ListProductsHandler.java](ListProductsHandler.java) | `application/query/list` | Query record with convenience constructor |
| [ProductResult.java](ProductResult.java) | `application/query/result` | Output record with `from(domain)` |
| [PageResult.java](PageResult.java) | `com.example.app.shared.application.query.result` | Shared page record with `hasNext` and `map` |
