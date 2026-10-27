# Deploy agency release — runbook

Scope: Deployment-phase release of agency foundation changes (docs, office code, state-safe).

## Preconditions

- Implementation/design/analysis work for the release scope committed in git.
- Tests referenced in `docs/task-lifecycle-resource-rules-test-plan.md` green on isolated state:
  `AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js`.
- `security_signoff` eligibility recorded for this release (or consciously accepted as remaining risk).
- No pending uncommitted office changes except intended release.

## Backup

1. `cp -a state/agency.json state/agency.json.bak-$(date +%Y%m%d%H%M%S)`.
2. `cp -a state/credentials.json state/credentials.json.bak-<ts>` (if rotated).
3. Record git commit SHA (`git rev-parse HEAD`) and state file timestamp.

## Deploy steps

1. Stop the running `server.js` instance gracefully (SIGTERM), ensuring no in-flight mutation.
2. `git pull`/`git checkout <release-sha>` under office root; rerun `npm ci` only if dependencies changed.
3. Keep `state/` out of git (already ignored); do not overwrite live state with repository state.
4. Set env (`AGENCY_STATE_DIR`, `AGENCY_CREDENTIALS_FILE`, `AGENCY_ROOT`, `PORT`) for the site.
5. Start server; confirm startup logs and `AGENCY_STATE_DIR` path.
6. Run post-deploy checks:
   - `curl … /api/agency/state` returns 200 with expected sprint/task counts.
   - `docs/` deliverables exist and match board refs.
   - `tools/agency_check.py summary` (if available) matches expected board.

## Smoke checklist

- Board page loads; all 7 phases visible.
- Workload panel shows utilization and capacity.
- Auth: unauthenticated POST rejected 401; wildcard CORS absent.
- Create/read task and status transitions behave per documented rules.
- Autonomy trigger (if enabled) respects kill file and budget.

## Gate and rollback markers

- Deployment gate: `security_signoff` approved by network_and_security/security_operations_soc when available; otherwise recorded gap.
- Rollback: restore state backup, checkout prior commit, restart; verify `metrics()` and task counts.
- Retain `.bak` files until post-deploy observation complete.

Definition of done: backup, deploy, smoke, rollback dry-run verified; release notes appended to activity.
