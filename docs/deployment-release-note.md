# Agency Release — Deployment Note

**Release:** Virtual Office agency foundation for the Virtual Stockbroker Company site
(`site.json` name "Virtual Stockbroker Company", kind `company`,
`proj_trading`, 14-phase pipeline, budget 480 h). Scope per
`docs/deploy-agency-release-runbook.md`: docs, office code and state-safe
changes only. Deployed runtime: `virtual-office-stocks.service`
(port 9013, state dir `/home/stocks/state`); `opencode-server.service`
unit present under `/etc/systemd/system/` (reference only, not executed).

**Delivered:** 6-stage project pipeline (Registration → ... → Done) with RACI;
typed acceptance criteria; board/task engine; agent credentials model
(SHA-256 digests, 0600/0700); site-scoped phases/gates; SSE activity stream;
monitoring dashboard; token-watch and savings reporting; SOP and per-role
guidelines (ratified D8.2). All work state is server-owned under `state/`.

**Deploy gate `security_signoff`:** CLOSED / not granted. Approver roles
`network_and_security` and `security_operations_soc`. No open Critical remain,
but one High item (static-file handler, F-09/F-10) blocks grant; Medium
findings ship only as tracked follow-ups with explicit risk acceptance. No
Deployment-phase task is signed off by this note; eligibility recorded as a
remaining gap/risk, not bypassed.

**Recovery rules (no push, no live credentials):** local commits only — no
push, tag, PR, or remote write without owner's explicit go-ahead
(AGENTS.md §Version control). `state/` is never committed (ignored); do not
overwrite live state with repository state. Back up `state/agency.json` and
`state/credentials.json` before stop; record `git rev-parse HEAD` and state
timestamp. Stop `server.js` via SIGTERM; env (`AGENCY_STATE_DIR`,
`AGENCY_CREDENTIALS_FILE`, `AGENCY_ROOT`, `PORT`) set per site. Test
harnesses redirected to `/tmp/*`. No real broker credentials, live trading,
external publishing, or owner bot tokens in code; tokens stay in
`state/client.json` (ignored) and store holds digests only.

**Rollback posture:** restore prior state backups, `git checkout <prior-sha>`,
restart service, verify `/api/agency/state` (200), roster/metrics, task
counts. Smoke critical client path verified in a real browser post-deploy;
retain `.bak` files until observation complete. Rollback dry-run exercised at
least once before sign-off; QA accepts, not DevOps/SRE.

**Recent commits (context):** `e479c32` D3 self-acceptance/P4/P6 notes;
`c3c6285` security review, lifecycle test evidence, runbook/SLA;
`5961b2b` workflow and UX panel specs. HEAD branch `feat/skill-integration`.

Produced for task_wzmpwk.