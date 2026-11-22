# Account Management and Recovery

- Confirm which system owns the credential. For a provider-managed password, use that provider's supported change and reset flows. Do not collect provider passwords in Angular or create a local password for a social-only account by default.
- Treat signed-in password changes and signed-out recovery separately. For a signed-in change, require recent authentication before changing credentials. For recovery, avoid disclosing whether an account exists and rate-limit requests; leave reset-token issuance and validation to the credential owner.
- Define which application and provider sessions are revoked after a change or reset. Verify each separately: provider logout or password reset does not necessarily invalidate a Spring session cookie.
- Verify the account's supported recovery methods, expired or reused reset links, and session behavior after successful recovery.
