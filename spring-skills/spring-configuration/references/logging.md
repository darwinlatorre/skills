# Logging

## Output by profile

| Profile | Format | Levels |
| --- | --- | --- |
| `dev` | Human-readable line on stdout | Application package `DEBUG`, root `INFO` |
| `prod` or none | One ECS JSON object per event on stdout | Root `INFO` |

The application writes no log files. Retention and shipping (Loki, Elasticsearch) belong to the runtime that collects stdout (for example Docker's `local` driver with size and file limits).

## Format

Spring Boot writes both formats from properties. Do not add a `logback-spring.xml`.

```yaml
# application.yml
logging:
  structured:
    format:
      console: ecs

# application-dev.yml: an empty format turns structured logging off
logging:
  structured:
    format:
      console: ""
  pattern:
    console: "%d{HH:mm:ss.SSS} %-5level [%thread] %logger{36} %mdc %msg %kvp%n%ex"
```

- The `dev` pattern includes the MDC and the key-value pairs of business events.
- Writes to stdout are synchronous. Add a Logback file with an `AsyncAppender` only when a load test shows that logging slows requests, and then set `neverBlock` to `false` and `discardingThreshold` to `0`, so no event is lost.

## Business events

Use the SLF4J fluent API with key-values; ECS turns them into fields.

```java
log.atDebug()
        .addKeyValue("event.action", "product.fetched")
        .addKeyValue("productId", id.toString())
        .log("Product found");
```

| Kind | Level | When | Fields |
| --- | --- | --- | --- |
| Write (`product.created`, `.updated`, `.deleted`) | `INFO` | After the transaction commits | Entity ID |
| Read (`product.fetched`, `product.listed`) | `DEBUG` | After success | ID, or `page` and `resultCount` |

- `event.action` is `{noun}.{past-tense verb}` and is a stable contract for collectors and dashboards; list every action in the README.
- Do not log not-found errors again from handlers; the error response already describes them.
- Do not log search filters, personal data, or tokens. Keep IDs out of metric labels when deriving counters.
- Log-derived counters are not an audit record.

## After-commit write events

Group a capability's write events in `application/command/logging/{Noun}WriteLog` (see [ProductWriteLog.java](../assets/examples/ProductWriteLog.java)):

```java
private static void afterCommit(String action, String message, UUID id) {
    if (!TransactionSynchronizationManager.isActualTransactionActive()) {
        publish(action, message, id);              // the repository call already committed
    } else if (TransactionSynchronizationManager.isSynchronizationActive()) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                publish(action, message, id);
            }
        });
    }
}
```

- A rollback never emits a success event.
- Handlers call `ProductWriteLog.created(id)` right after the port call.
- `final` class with a private constructor and `@Slf4j`.
