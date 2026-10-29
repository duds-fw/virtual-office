# Verification: Owner-facing escalation surface

## Scope
Audited the escalation surface spanning `agency.js` (ladder, derivation, resolve, metrics), `server.js` (resolve route), `public/index.html` (rendering/actions), and `tools/agency_rules_test.js` (ladder assertions). Evidence was taken from code ranges only; no runtime or shell probes were run.

## Evidence

- `agency.js:81-87` — `ESCALATION_PATH` defines three levels only: `1 Product Owner`, `2 Orchestrator`, `3 Client`; each includes `matrixRole`.
- `agency.js:87` — `BLOCK_ESCALATION_MS` defaults to `24 * 60 * 60 * 1000` (24h), overridable by `AGENCY_ESCALATION_MS`.
- `agency.js:1310-1332` — `deriveEscalationLevels` computes `Math.min(3, 1 + Math.floor((now - blockedSince) / BLOCK_ESCALATION_MS))` for unresolved rows only.
- `agency.js:1346-1388` — `recordEscalation` reuses the existing unresolved row for a task (`existing`) instead of inserting a duplicate; it updates `level`, `owner`, `matrixRole`, `reason`, and preserves `blockedSince`, except it creates one when absent and caps storage at 100.
- `agency.js:1028-1081` — `resolveEscalation` looks up by id, rejects `already_resolved`, `task_not_blocked`, and `escalation_not_found`; sets `resolvedAt = Date.now()` only on successful `save()`, rolling back otherwise; leaves task status/reason untouched (design D2).
- `server.js:2725-2741` — `POST /api/agency/escalation/:id/resolve` delegates to `agency.resolveEscalation(..., req.agencyCaller)` and returns HTTP 200 with the resolved object; error codes map through `ESCALATION_RESOLVE_STATUS` (404/409/500).
- `public/index.html:1365` — `ESC_LEVEL_LABELS` mirrors three levels `Product Owner`, `Orchestrator`, `Client`.
- `public/index.html:1470-1501` — Resolve flow POSTs `{ reason }`, disables the button, shows `…`, then refreshes/re-renders on HTTP 200 and surfaces `escErrors` on failure.
- `public/index.html:1504-1539` — `renderEscalations` separates open and resolved rows and never caps open rows; resolved rows cap at `ESC_RESOLVED_CAP = 5`.
- `agency.js:1590-1597` — metrics expose `escalations.open` and `byLevel` with `level`, `owner`, and count, filtered to unresolved matching levels; `tests:agency_rules_test.js:111-116` asserts `byLevel` counts sum to `open`.

## Verdict
PASS. The surface implements the three-level escalation ladder, enforces a 24h-per-level window by default, prevents duplicate active escalations for one task, exposes an id-based resolve endpoint with server-side timestamps and rollback on save failure, provides UI resolve actions, and reports open counts plus per-level/owner metrics.

## Residual risks
- Resolve is not role-gated inside `resolveEscalation`; authorization depends on upstream `req.agencyCaller`/middleware and route-level controls.
- Derivation is pull-time only (on reads/state writes), so clients must poll to observe level advancement.
- Level computation depends on `blockedSince`; if clock skew or stale records exist, UI and server may temporarily disagree until a refresh.
- A 24h default may delay visible escalation in low-traffic setups; override is environment-controlled only.