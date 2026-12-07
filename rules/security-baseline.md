# Rule: Security & Data Integrity Baseline

1. **AuthN + AuthZ on every boundary**: Every state-changing or private read endpoint must enforce both authentication and resource ownership / permission checks.
2. **Validate untrusted input**: Validate types, bounds, and schemas at system boundaries before passing data to domain logic or storage.
3. **Zero secrets in code or logs**: Never hardcode API keys, tokens, passwords, or private keys; never log raw credentials, PII, or auth headers.
4. **Injection & web safety**: Use parameterized queries/ORM bindings only; prevent XSS, SSRF, path traversal, and unsafe shell interpolation.
5. **Safe migrations & idempotency**: Never edit already-applied DB migrations; design payment/webhook/retry paths to be idempotent and transactional.
6. **Never weaken checks**: Never bypass linters, typechecks, security rules, or tests (`--no-verify`, `.skip`, `any` casts to hide errors) to force green builds.
