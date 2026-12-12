<!-- office:board-history-record -->
# Security Sign-off — task_i9ehbs "Deploy agency release"

Date: 2026-12-12
Reviewer: network_and_security (security_operations_soc co-approver)
Task: i9ehbs — Deployment phase, gate security_signoff

## Verdict: GO

- Bind address defaults to loopback (127.0.0.1); public exposure is via tunnel only, not a wildcard socket.
- Credential store holds sha256 digests at 0600 in a 0700 dir; owner secret is isolated per instance (IS_THE_OFFICE guard).
- Path resolution is single-sourced in office-paths.js; scratch instances cannot overwrite the live owner secret.
- Gate approval endpoint enforces agent kind, approve scope, and caller/role match before dispatching to agency.approveGate.
- Attachment serving validates name regex, task claim, path containment, extension allow-list, nosniff and CSP sandbox.

Overall verdict: GO — no blocking security findings; deployment may proceed.
