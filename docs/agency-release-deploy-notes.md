<!-- office:board-history-record -->
# Agency release — deploy notes (task_i9ehbs)

**Task:** Deploy agency release · `task_i9ehbs` · Deployment phase · DevOps/SRE
**Gate:** `security_signoff` APPROVED by network_and_security (ns)
**Branch:** `feat/skill-integration` · HEAD `c3c5745` · working tree clean
**Date:** 2026-12-12

## What this release contains
Virtual Office server (`server.js` on `virtual-office.service`), loopback `127.0.0.1:9012`, plus the agency domain model (`agency.js`) and project pipeline. Local-only deploy: no remote push, PR, tag, or external deploy. Service drift currently serving `99c4881` vs tree `c3c5745`; a restart is required to serve the current tree but must NOT be performed without owner go-ahead.

## Prechecks (run from `/home/opencode/virtual-office`)
```
node tools/sop-consistency-check.js
AGENCY_STATE_DIR=/tmp/agency-test node tools/agency_rules_test.js
AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js
AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js
node tools/queue_check.js
```
Expected: each prints `N passed, 0 failed` and exits 0. `state/` and `.autonomy_stop` are never part of the release.

## Deploy steps (local only, owner-authorized)
1. Confirm owner go-ahead for restart (restart aborts in-flight ticks/subagents).
2. `systemctl stop virtual-office.service` (or stop the direct `node server.js`).
3. Verify `git status` clean and HEAD is the intended ref.
4. `systemctl start virtual-office.service` (or `PORT=9012 HOST=127.0.0.1 node server.js`).

## Postchecks
- `systemctl is-active virtual-office.service` → `active`.
- `curl -s -H "X-Agency-Token: owner.$(cat ~/.config/virtual-office/owner.secret)" http://127.0.0.1:9012/api/agency/health` answers.
- `curl ... /api/agency/state` returns the board with unchanged task ids/statuses.
- No drift: serving ref matches tree ref.

## Rollback
Tree is committed and clean. Revert to previous known-good commit, then run the sanctioned (owner-authorized) restart:
```
git revert <release-ref>   # or: git checkout <prev> -- . && commit
```
State is never rolled back from git — it is server-owned in memory. Restart is scheduled, not immediate, because it aborts in-flight ticks/subagents.

## Reminder
Never commit `state/` (server-owned, rewritten every tick; `.gitignore`d). `state/client.json` holds the owner bot token and must never enter history. No push/tag/restart without owner go-ahead.