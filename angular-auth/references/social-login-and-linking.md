# Social Login and Account Linking

- Enable social connections at the selected identity provider. Keep Angular's existing `/api/session/login` navigation and the [BFF callback and cookie contract](cookie-session-bff.md#browser-contract). Let the provider show the available sign-in methods.
- Identify an external account by its verified `(issuer, subject)`, not by email. Never link accounts automatically just because their email addresses match, even if both are verified.
- For explicit linking, require a recently authenticated session and proof of control of the identity being linked. If merging existing accounts, require proof of control of both. Prevent an identity already linked elsewhere from being reassigned implicitly.
- Verify first sign-in, repeat sign-in, canceled login, and matching emails that must remain separate until explicitly linked.
