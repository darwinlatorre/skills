# Security BFF Examples

| File | Location | Shows |
| --- | --- | --- |
| [SecurityConfiguration.java](SecurityConfiguration.java) | `shared.infrastructure.config` | Filter chain, entry points, CSRF, logout |
| [SpaOidcLogoutSuccessHandler.java](SpaOidcLogoutSuccessHandler.java) | `shared.infrastructure.config` | `202` + `Location` logout for XHR |
| [User.java](User.java) | `auth.application.query.result` | Provider-independent user |
| [GetUserUseCase.java](GetUserUseCase.java), [UserPort.java](UserPort.java) | `auth.application.port.in` / `.out` | Ports |
| [GetUserHandler.java](GetUserHandler.java) | `auth.application.query.get` | Use case |
| [OidcUserAdapter.java](OidcUserAdapter.java) | `auth.infrastructure.adapter.out.security` | Claims mapping |
| [UserController.java](UserController.java), [UserRes.java](UserRes.java) | `auth.infrastructure.adapter.in.rest` | `GET /api/me` |
