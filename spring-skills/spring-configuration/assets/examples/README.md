# Configuration Examples

| File | Location | Shows |
| --- | --- | --- |
| [application.yml](application.yml) | `src/main/resources` | Shared, production-safe defaults |
| [application-dev.yml](application-dev.yml) | `src/main/resources` | Local overrides |
| [application-prod.yml](application-prod.yml) | `src/main/resources` | Deployment datasource |
| [logback-spring.xml](logback-spring.xml) | `src/main/resources` | Dev pattern, ECS JSON, async stdout |
| [ProductWriteLog.java](ProductWriteLog.java) | `products.application.command.logging` | After-commit write events |
