# Security Review — Agency API

Purpose: independent security review of the Virtual Office agency HTTP API before any customer-facing release, covering how callers authenticate, how gate decisions are enforced, how untrusted input is validated, how notifications are emitted to external channels, and how actions are audited.

- **Auth:** verify owner token handling, session expiry, least-privilege role mapping, no hardcoded credentials, and absence of default/weak secrets in `state/client.json`.
- **Gates:** confirm approval gates cannot be bypassed, that approver identity is derived server-side (never caller-supplied), and forced-failed transitions leave an audit trail.
- **Input validation:** check all `/api/*` routes for schema validation, size limits, content-type enforcement, and injection/XSS safeguards, including task and project payloads.
- **Channels:** review Telegram/owner notification paths for secret leakage, output encoding, and absence of untrusted content in outbound messages.
- **Audit:** confirm every state mutation, acceptance decision, and gate override produces an immutable, timestamped record queryable via the agency API.

Acceptance check: a passing review requires zero Critical or High findings and an attached evidence reference for each Medium finding.