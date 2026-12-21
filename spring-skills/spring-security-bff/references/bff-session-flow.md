# BFF Session Flow

## Contract with the SPA

| Step | Request | Response |
| --- | --- | --- |
| Who is signed in | `GET /api/me` | `200` with `id`, `username`, `email`, `name` (nullable claims), or `401` |
| Sign in | Full navigation (not XHR) to `/oauth2/authorization/oidc` | Redirect to the provider, then back to `/` with a session |
| Call the API | `/api/**` with the session cookie | Normal response, or `401` without a redirect |
| Write | `POST`/`PUT`/`DELETE` with `X-XSRF-TOKEN` = `XSRF-TOKEN` cookie | `403` if missing or wrong |
| Sign out | XHR `POST /logout` with `X-XSRF-TOKEN` | `202` with the provider end-session URL in `Location`; the SPA navigates to it |

Login rotates the CSRF token; the SPA calls `GET /api/me` after the login redirect and before its first write to receive the new cookie. Angular `HttpClient` echoes `XSRF-TOKEN` automatically for same-origin writes.

## Filter chain

See [SecurityConfiguration.java](../assets/examples/SecurityConfiguration.java).

```java
@Configuration(proxyBeanMethods = false)
public class SecurityConfiguration {
    static final String LOGIN_PATH = "/oauth2/authorization/oidc";

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, ClientRegistrationRepository clientRegistrations) throws Exception {
        return http
                .authorizeHttpRequests(requests -> requests
                        .requestMatchers("/health", "/health/**", "/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml", "/swagger-ui.html", "/swagger-ui/**")
                        .permitAll()
                        .anyRequest()
                        .authenticated())
                .oauth2Login(Customizer.withDefaults())
                .exceptionHandling(exceptions -> exceptions
                        .defaultAuthenticationEntryPointFor(
                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                                PathPatternRequestMatcher.withDefaults().matcher("/api/**"))
                        .defaultAuthenticationEntryPointFor(
                                new LoginUrlAuthenticationEntryPoint(LOGIN_PATH),
                                AnyRequestMatcher.INSTANCE))
                .requestCache(cache -> cache.requestCache(new NullRequestCache()))
                .csrf(CsrfConfigurer::spa)
                .logout(logout -> logout.logoutSuccessHandler(new SpaOidcLogoutSuccessHandler(clientRegistrations)))
                .build();
    }
}
```

| Piece | Why |
| --- | --- |
| Two entry points | The SPA decides when to start login; API calls get a status, pages go straight to the provider. |
| `NullRequestCache` | Prevents landing on a JSON URL after login. |
| `CsrfConfigurer::spa` | Readable `XSRF-TOKEN` cookie plus BREACH-safe handling for the header Angular sends. |
| `SpaOidcLogoutSuccessHandler` | An XHR cannot follow a cross-origin redirect, so return `202` + `Location` (`setPostLogoutRedirectUri("{baseUrl}")`). |

## Client registration and cookies

```yaml
spring:
  security:
    oauth2:
      client:
        provider:
          oidc:
            issuer-uri: ${OIDC_ISSUER_URI}
        registration:
          oidc:
            client-id: ${OIDC_CLIENT_ID}
            client-secret: ${OIDC_CLIENT_SECRET}
            authorization-grant-type: authorization_code
            redirect-uri: "{baseUrl}/login/oauth2/code/{registrationId}"
            scope: openid,profile,email
server:
  servlet:
    session:
      cookie:
        http-only: true
        secure: true
        same-site: lax
```

- Registration ID `oidc` is provider-neutral (Keycloak, Auth0, others); switching provider changes only variables and the claims adapter.
- `dev` overrides `secure: false` only for `http://localhost` browsers that reject secure cookies.
- Provider setup: confidential client, Standard Flow, redirect URI `{baseUrl}/login/oauth2/code/oidc`, post-logout redirect URI `{baseUrl}`.

## Session store

The session holds the tokens, so where it lives decides whether users stay signed in across restarts and instances.

```yaml
spring:
  session:
    jdbc:
      initialize-schema: never   # Flyway owns the tables
server:
  servlet:
    session:
      timeout: 30m
```

- Dependency `spring-boot-starter-session-jdbc`; tables `spring_session` and `spring_session_attributes` in a Flyway migration copied from `org/springframework/session/jdbc/schema-postgresql.sql` (see the [V5 example](../../spring-persistence/assets/examples/db/migration/V5__create_spring_session.sql)).
- The cookie becomes `SESSION`; Boot applies `server.servlet.session.cookie.*` to it.
- Verify the cookie flags against a real server (`webEnvironment = RANDOM_PORT`): with MockMvc there is no embedded server, Boot falls back to the servlet context's cookie config, and the flags are missing.
- Attributes use Java serialization: after a Spring Security upgrade, clear `spring_session` instead of failing on old sessions.
- Adapt: one instance where a restart may sign everyone out can keep the in-memory session and skip the dependency and table.

### What the session store holds

- The session row holds the `SecurityContext`: the `OidcUser` with its claims and ID token (used as `id_token_hint` on logout). Attributes are Java-serialized, not encrypted.
- The access and refresh tokens are **not** in the session: Boot's default `InMemoryOAuth2AuthorizedClientService` keeps them in application memory, so they are lost on restart and not shared between instances. Harmless while the BFF only authenticates users.
- Adapt when the BFF calls other APIs with the user's token: register `JdbcOAuth2AuthorizedClientService` (table `oauth2_authorized_client` in a Flyway migration), or users keep a session but lose their token after a restart.
- The `SESSION` cookie is only base64 of `spring_session.session_id`. Anyone who can read the table can take over every live session, so protect the database like a credential store: least-privilege user, TLS to the database, encrypted backups.
- Encrypt tokens at rest only when refresh tokens are persisted (the JDBC authorized client table): they are long-lived and accepted by the provider. Use `Encryptors` from Spring Security Crypto with a key from the environment. Encrypting the ID token alone adds little: it is short-lived, and the readable session ID is the stronger key.

## Authorization

The reference enforces authentication only. When roles or scopes are needed, map provider roles to authorities in one place and use `requestMatchers(...).hasRole(...)` or method security; document the access matrix in the README.
