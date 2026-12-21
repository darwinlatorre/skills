# Error Handling Examples

| File | Location | Shows |
| --- | --- | --- |
| [ProductNotFoundException.java](ProductNotFoundException.java) | `products.application.exception` | Not-found outcome built from the ID |
| [DuplicateProductSkuException.java](DuplicateProductSkuException.java) | `products.application.exception` | Conflict that keeps the original cause |
| [ProductExceptionHandler.java](ProductExceptionHandler.java) | `products.infrastructure.adapter.in.rest.exception` | Ordered feature advice: not found, duplicate SKU, concurrent update, domain safety net |
| [GlobalExceptionHandler.java](GlobalExceptionHandler.java) | `shared.infrastructure.adapter.in.web.exception` | Standard problems, `VALIDATION_ERROR`, and the `INTERNAL_ERROR` fallback |
| [ValidationErrorRes.java](ValidationErrorRes.java) | `...exception.dto` | `errors[]` item |
| [ValidationErrorMapper.java](ValidationErrorMapper.java) | `...exception.mapper` | Safe messages for binding failures |

The SKU translation lives in [ProductPersistenceAdapter.java](../../../spring-persistence/assets/examples/ProductPersistenceAdapter.java).

Codes: [ProductErrorCode.java](ProductErrorCode.java) (`products.infrastructure.adapter.in.rest.exception`) and [CommonErrorCode.java](CommonErrorCode.java) (`shared.infrastructure.adapter.in.web.exception`).
