# Stack and Build

## New service

Start from the public template:

```sh
gh repo create <name> --template darwinlatorre/spring-service-template --private --clone
cd <name> && ./rename.sh <groupId> <artifactId>
```

## Reference stack

Check the project's `pom.xml` first; adopt these choices for new projects.

| Concern | Choice |
| --- | --- |
| Runtime | Java 27, Spring Boot 4.2.x (`spring-boot-starter-parent`) |
| Build | Maven with the wrapper (`./mvnw`); never require a global Maven |
| Web | `spring-boot-starter-webmvc` (servlet stack, not WebFlux) |
| Validation | `spring-boot-starter-validation` |
| Persistence | `spring-boot-starter-data-jpa`, PostgreSQL driver (`runtime` scope) |
| Migrations | `spring-boot-starter-flyway` plus `flyway-database-postgresql` |
| Security | `spring-boot-starter-security-oauth2-client` (BFF, session-based) |
| Health | `spring-boot-starter-actuator`, only `health` exposed at `/health` |
| Sessions | `spring-boot-starter-session-jdbc` (BFF sessions in PostgreSQL) |
| API docs | `springdoc-openapi-starter-webmvc-ui` with an explicit version |
| Boilerplate | Lombok, `provided` scope, registered in `annotationProcessorPaths` |
| JPA metamodel | `hibernate-processor` in `annotationProcessorPaths`, version `${hibernate.version}` from the Boot parent |
| Formatting | `spotless-maven-plugin` with the Eclipse formatter |
| Local database | `compose.yaml` with PostgreSQL on `127.0.0.1:5434`, credentials from `.env` |
| CI | GitHub Actions: Temurin 27, PostgreSQL service, `./mvnw -B verify` |

Spring Boot 4 splits test starters per module (`spring-boot-starter-webmvc-test`, `-data-jpa-test`, and so on); add the matching one when adding a starter.

## Build plugins

```xml
<plugin>
    <groupId>com.diffplug.spotless</groupId>
    <artifactId>spotless-maven-plugin</artifactId>
    <executions>
        <execution>
            <id>check-java-format</id>
            <phase>validate</phase>
            <goals><goal>check</goal></goals>
        </execution>
    </executions>
    <configuration>
        <java>
            <includes>
                <include>src/main/java/**/*.java</include>
                <include>src/test/java/**/*.java</include>
            </includes>
            <eclipse>
                <file>${project.basedir}/.mvn/eclipse-formatter.xml</file>
            </eclipse>
            <importOrder>
                <order>java,javax|jakarta,,org.springframework,\#</order>
            </importOrder>
        </java>
    </configuration>
</plugin>
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <configuration>
        <annotationProcessorPaths>
            <path>
                <groupId>org.projectlombok</groupId>
                <artifactId>lombok</artifactId>
                <version>${lombok.version}</version>
            </path>
            <path>
                <groupId>org.hibernate.orm</groupId>
                <artifactId>hibernate-processor</artifactId>
                <version>${hibernate.version}</version>
            </path>
        </annotationProcessorPaths>
    </configuration>
</plugin>
```

- `spotless:check` runs in `validate`, so `./mvnw clean verify` fails before compiling unformatted code. The build never rewrites sources.
- Fix formatting with `./mvnw spotless:apply`; check it with `./mvnw spotless:check`.

## Repository hygiene

- `.gitattributes`: `/mvnw text eol=lf` and `*.cmd text eol=crlf`.
- Ignore `target/`, IDE folders, and `.env`; commit `.env.example` with placeholders. Never commit credentials.
- Keep the README as the operational contract: profiles, environment variables, endpoints, error codes, and log events.
