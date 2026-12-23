# Persistence Examples

Package root `com.example.app.products.infrastructure.adapter.out.persistence`.

| File | Location | Shows |
| --- | --- | --- |
| [ProductJpaEntity.java](ProductJpaEntity.java) | `persistence` | `@Version`, `@CreationTimestamp`, soft delete |
| [ProductPersistenceMapper.java](ProductPersistenceMapper.java) | `persistence` | Domain ↔ entity mapping |
| [ProductPersistenceAdapter.java](ProductPersistenceAdapter.java) | `persistence` | Port implementation, `Page` results, constraint translation, dirty-checking updates |
| [ProductJpaRepository.java](ProductJpaRepository.java) | `persistence.repository` | Spring Data repository with Specifications |
| [ProductSpecifications.java](ProductSpecifications.java) | `persistence.repository` | Escaped, case-insensitive dynamic filters |
| [db/migration/](db/migration/) | `src/main/resources/db/migration` | Create table, then additive columns with defaults |

This capability has one class of each kind, so only `repository` is a folder. See [Folders](../../references/jpa-adapters.md#folders) for larger ones.
