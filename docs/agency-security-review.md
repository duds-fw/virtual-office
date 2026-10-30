# Agency API Security Review

Scope: `server.js` (HTTP/auth layer), `agency.js` (domain), `docs/agency-decisions.md` (boundaries). Static review only; no live API requests; no code changed.

## Controls observed (current code)

1. **Loopback bind.** Server listens on `127.0.0.1` by default (`HOST || 127.0.0.1`); public access is via tunnel rather than a wildcard listener.
2. **Credential-bearing auth.** Every mutating/read board call presents `principalId.secret` (`X-Agency-Token`); store holds SHA-256 digests, file mode 0600 under 0700 dir; principals can be revoked. Unknown/revoked principals are refused.
3. **Scope gating.** Approvers are agent principals mapped through `SCOPE_BY_MATRIX_ROLE` (ui/ux, PO, network/security, risk, compliance) with `approve`. Agent kind required; owner kind cannot self-approve gates via the HTTP path.
4. **Server-owned state.** `state/agency.json` is held in memory and rewritten on save; documents explain that direct file edits during server run are forbidden. Test harnesses are redirected to `/tmp/*` by `test-state` guard to protect live state.
5. **Phase gates.** Deployment requires `security_signoff`; the gate must be approved by an approver role (network_and_security / security_operations_soc) before completion. Executing roles may not accept their own work; only PO/client accept (P7/P8).
6. **Boundaries.** Live trading OFF, real capital OFF, external publishing OFF. No real broker credential path is enabled by the office.

## Accepted risks / residual gaps

- Rate limiting and CORS origin allow-list details should be confirmed from the actual response headers in the deployed configuration; this review is static.
- Approval-gate verification depends on role principals being provisioned through `tools/agency_credentials.js`; if a role principal is missing, its gate cannot be approved remotely.
- A UI change is not acceptance-evidence-equivalent to a browser check; the sweep (`tools/ui_verify.js`) is required for client-visible changes.

## Sign-off statement

This review is code-reading only and makes no runtime claim. Approvers with `approve` scope must be provisioned and act authenticated. No gate is approved by this document.

Produced for task_waanq1.