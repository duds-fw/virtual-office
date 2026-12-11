# Deployment record — task_i9ehbs

<!-- office:board-history-record -->

**Task:** *Deploy agency release* (`task_i9ehbs`) · proj_office_build · Deployment phase.
**Release ref:** `aadd478` (tree context / latest known code commit; docs-only follow-up `cf04e7e` on top).
**What is being deployed:** the Virtual Office server — `server.js` on `virtual-office.service`, loopback `127.0.0.1:9012` (PORT from env, default 9012; state dir `AGENCY_STATE_DIR` or `<root>/state`). No external/remote deploy and no push is performed.

## Pre-deploy checks (run from `/home/opencode/virtual-office`)

```text
node tools/sop-consistency-check.js
AGENCY_STATE_DIR=/tmp/agency-test node tools/agency_rules_test.js
AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js
AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js
node tools/queue_check.js
```

Expected: each prints `N passed, 0 failed` and exits 0. `state/` and `.autonomy_stop` are never part of the release.

## Start

```bash
systemctl start virtual-office.service
# or, direct: PORT=9012 HOST=127.0.0.1 node /home/opencode/virtual-office/server.js
```

## Health check

```bash
systemctl is-active virtual-office.service
curl -s -H "X-Agency-Token: owner.$(cat ~/.config/virtual-office/owner.secret)" http://127.0.0.1:9012/api/agency/health
curl -s -H "X-Agency-Token: owner.$(cat ~/.config/virtual-office/owner.secret)" http://127.0.0.1:9012/api/agency/state
```

Passing: service `active`, health JSON answers, board unchanged (same task ids/statuses).

## Rollback

Tree is committed and clean. Roll back to the previous commit `447dc1c`:

```bash
git revert aadd478        # or: git checkout 447dc1c -- . && commit
# then re-run the sanctioned restart (local only)
```

State is never rolled back from git; it is server-owned in memory. A restart aborts in-flight ticks/subagents, so rollback is scheduled, not immediate.

## Verdict

**Deployment recorded — ready for local deploy (no remote push, tag, or external deploy performed).**