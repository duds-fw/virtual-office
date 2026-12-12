# Security Review — Agency API

Scope: `server.js` HTTP surface (`/api/*`), credential store (`credential-store.js`), path resolution (`office-paths.js`). Read-only review; no code changed.

## Auth model

- Two credential forms: `X-Agency-Token: <principalId>.<secret>` (agents/CLI/automation) and `Cookie: agency_console=<sid>` (owner console).
- Secrets stored only as sha256 digests in `state/credentials.json` (0600) inside a 0700 directory. Plaintext owner secret written once to `~/.config/virtual-office/owner.secret` (0600) for automation.
- `authenticateRequest()` prefers a presented token header over the cookie; with neither, 401. Store read per request (rotation/revocation live).
- Principal -> matrix role -> scopes; owner token adds `re-pair`; console session gets client scopes only.
- Browser origin gate: foreign `Origin` refused with 403 before auth; allow-list from loopback + `AGENCY_CORS_ORIGINS`. No wildcard origin.
- Console session: 256-bit random sid, in-memory, 12h TTL sliding, `HttpOnly; SameSite=Strict`; minted only when caller proves owner credential. Disabled on non-loopback bind.
- Default bind `127.0.0.1` (`HOST`/`PORT` env). Body capped at 1MB (declared size refused before read); drain capped 8MB.

## Strengths

- Fail-closed: missing/unreadable store returns 401; loose dir/file perms refused at startup (`assertPermissions`).
- Constant-time digest compare; digest shape validated; secrets never logged/echoed.
- Single credential guard covers every `/api/*` path; caller identity comes only from server state.
- Origin allow-list replaces prior wildcard CORS.
- Attachment endpoint: extension allow-list, `X-Content-Type-Options: nosniff`, CSP `default-src 'none'; sandbox`, `no-store`.
- Mutation audit trail on all mutating requests.

## Risks

| # | Finding | Severity | Location |
|---|---|---|---|
| 1 | No rate limit / lockout on credential validation; online brute force of `<id>.<secret>` possible (secret is 256-bit, so practical only against short/weak provisioned secrets). | med | `authenticateToken` |
| 2 | Console cookie has no `Secure` flag; if an HTTPS tunnel front-ends a loopback bind, cookie can be sent over plaintext HTTP. | med | `mintConsoleCookie` (line ~412) |
| 3 | No TLS in-process; confidentiality depends on reverse proxy/tunnel. Binding `HOST=0.0.0.0` exposes token auth over plaintext HTTP. | med | `HOST`/`listen` |
| 4 | No global security headers (HSTS, X-Frame-Options, CSP) on HTML/JS responses; only attachment endpoint sets CSP. | low | static handler |
| 5 | Repair confirmation codes are 8 hex chars (32 bits) with 2-min TTL; brute-forceable if endpoint reachable. | low | `issueRepairConfirmation` |
| 6 | Owner plaintext secret persisted on disk by design (0600); compromise of host user = full compromise. | low | `OWNER_SECRET_FILE` |
| 7 | In-memory sessions lost on restart; not a vuln but forces re-auth; no revocation list for leaked sids beyond TTL/expiry. | low | `consoleSessions` |

## Recommended fixes

1. Add per-IP/per-principal rate limiting and temporary lockout on failed `authenticateToken` attempts (med).
2. Set `Secure` on the console cookie when request is HTTPS (or behind a trusted proxy signalling `X-Forwarded-Proto: https`) (med).
3. Document/require TLS termination for any non-loopback exposure; keep default loopback bind; warn on `HOST=0.0.0.0` without TLS (med).
4. Add baseline security headers to all responses (HSTS when HTTPS, `X-Frame-Options: DENY`, CSP for console) (low).
5. Lengthen repair codes to 128 bits (low).
6. Keep plaintext owner secret file mode 0600; consider removing after first provisioning in hardened deployments (low).
7. Add sid revocation / rotation on suspected compromise (low).

No critical findings. Auth design is sound: digests only, constant-time compare, fail-closed, origin-gated, loopback default.