# Persistence Examples

Package root `com.example.app.products.infrastructure.adapter.out.persistence`.

| File | Location | Shows |
| --- | --- | --- |
| [ProductJpaEntity.java](ProductJpaEntity.java) | `persistence` | `Persistable`, `@Version`, `@CreationTimestamp`, soft delete |
| [ProductPersistenceMapper.java](ProductPersistenceMapper.java) | `persistence` | Domain ↔ entity mapping |
| [ProductPersistenceAdapter.java](ProductPersistenceAdapter.java) | `persistence` | Port implementation, constraint translation, dirty-checking updates |
| [ProductJpaRepository.java](ProductJpaRepository.java) | `persistence.repository` | Spring Data repository with Specifications |
| [ProductSpecifications.java](ProductSpecifications.java) | `persistence.repository` | Escaped, case-insensitive dynamic filters |
| [db/migration/](db/migration/) | `src/main/resources/db/migration` | Create table, then additive columns with defaults |
