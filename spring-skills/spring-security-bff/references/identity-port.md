# Identity Port

The signed-in user is a capability (`identity`) built with the same hexagonal rules as any other.

| Piece | Location | Role |
| --- | --- | --- |
| `User` record | `identity/application/query/result` | Provider-independent view: `id` (subject), `username`, `email`, `name`; claims may be `null` |
| `UserPort` | `identity/application/port/out` | `Optional<User> current()` |
| `OidcUserAdapter` | `identity/infrastructure/adapter/out/security` | The only class that reads OIDC claims |
| `GetUserUseCase` / `GetUserHandler` | `port/in`, `query/get` | Returns the user or throws `IllegalStateException` (the chain guarantees a session) |
| `UserController` + `UserRes` | `infrastructure/adapter/in/rest` | `GET /api/me`, version 1 |

```java
@Component
public class OidcUserAdapter implements UserPort {
    @Override
    public Optional<User> current() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof OidcUser user)) {
            return Optional.empty();
        }
        return Optional.of(new User(user.getSubject(), user.getPreferredUsername(), user.getEmail(), user.getFullName()));
    }
}
```

- Use the provider's stable `sub` as the user ID; never the email or username.
- Other capabilities needing the current user inject `GetUserUseCase` (or their own port adapted to it), never `SecurityContextHolder`.
- Document nullable claims in the `User` Javadoc.
