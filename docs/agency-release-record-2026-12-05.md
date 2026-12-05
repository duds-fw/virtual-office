# Agency release record — 2026-12-05
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** *Deploy agency release* (`task_4tf8sq`) · Deployment phase · owner `devops_sre` (`dso`).
**Subject:** release the seven commits between the serving commit `d0d4dfd` and the tree's `1ad48df`, and put the office on them.
**Status:** STAGED, NOT DEPLOYED. The restart was not executed in this tick; §7 states why. Single site, local: no push, tag or release publication (owner only), and `state/` is never part of the release.

## 1. What ships

Serving commit `d0d4dfd`; tree HEAD `1ad48df`. Seven commits between them, newest first:

```text
  1ad48df docs(office): a delegate's command must be short
  0a5df5d fix(office): the acceptance write refuses what it does not understand
  0b2dede feat(office): the acceptance checklist is written only by the roles that may accept
  eee043e docs(office): a tick that reads STALE can restart the office itself
  05cf1a5 feat(office): the acceptance path names its own verifier
  374324b docs(office): the operations runbook is a record too
  40a22b4 feat(office): the task write path consults its caller
```

Four are behaviour changes (`40a22b4`, `05cf1a5`, `0b2dede`, `0a5df5d`), three are records (`374324b`, `eee043e`, `1ad48df`). Each commit's own subject is the office's statement of what it changed.
Serving code changed in: `agency.js`, `office-checks.js`, `project-pipeline.js`, `server.js`, `task-id.js` (65 files differ overall).

Drift verdict: **STALE** (serving `d0d4dfd`, tree `1ad48df`). The office is serving code the tree no longer holds.
Not in the release: `state/` (server-owned in memory, `.gitignore`d) and `.autonomy_stop` (the kill switch, `.gitignore`d).

## 2. Pre-deployment gates

- **Clean tree before deploy** — `git status --porcelain` empty (clean), HEAD `1ad48df` — **met**. This is also the restart tool's interlock: it refuses a tree holding uncommitted serving code.
- **SOP matches the code** — `node tools/sop-consistency-check.js` → 307 passed, 0 failed — **met**.
- **Rules, transitions, pipeline, bridge, paths, queue, metrics** — `agency_rules_test.js` 146/0, `agency_transition_test.js` 99/0, `project_pipeline_test.js` 119/0, `bridge_test.js` 44/0, `office_paths_test.js` 43/0, `queue_check.js` 10/0, `metrics_scope_test.js` 27/0 — **met**. `office_paths_test.js` is the one-owner-of-paths proof: the credential CLI and the running office resolve the same credential store.
- **Drift gate** — `node tools/service_drift_check.js` → 31 passed, 2 failed — **red, and it is this release's own subject**: both failures are the STALE verdict (the two live-office assertions at `tools/service_drift_check.js:193-194`). The gate goes green when the office serves `1ad48df`.
- **Citation check** — `node tools/task_citation_check.js` → 10 passed, 26 failed — **not this task's area; a separate defect**. It is not a deployment gate and does not block the restart; it is recorded here so it is not lost.
- **Browser sweep** — `node tools/ui_verify.js` — **not run in this tick**: no evidence of a change under `public/` is carried. If any of the 65 changed files is under `public/`, the sweep must pass before the restart (an HTTP assertion is not a browser check).
- **`security_signoff`** — a board gate signed by `network_and_security` or `security_operations_soc` (`docs/deployment-release-report.md` §2). It is not a check and this tick carries no evidence of its state; the Orchestrator confirms it before the task leaves the phase.

## 3. Deploy procedure

The sanctioned path is the office's own tool, `tools/restart_service.js` — not a hand-run `systemctl restart`: the delegated DevOps/SRE bash permission covers `systemctl is-active*` and `systemctl status*` but not `systemctl restart`, so in an unattended tick the restart is the tool's scheduled transient unit (`docs/office-operations-runbook-2026-12-05.md` §2). The plan, printed by `node tools/restart_service.js --dry-run` — the six steps, verbatim:

```text
  restart plan (dry run) — nothing has been changed
    verdict   : STALE (serving d0d4dfd, tree 0a5df5d; serving code changed: agency.js, office-checks.js, project-pipeline.js, server.js, task-id.js)
    service   : virtual-office.service
    unit      : virtual-office-restart.service (transient — fires in 300s, after the current tick's turn ends)
    1. POST http://127.0.0.1:33421/api/autonomy/stop      (arm the kill switch)
    2. systemctl stop virtual-office-restart.timer virtual-office-restart.service   (a leftover unit must not block this one)
    3. systemd-run --on-active=300 --unit=virtual-office-restart /bin/systemctl restart virtual-office.service
    4. wait up to 420s for virtual-office.service to be active and for /tmp/agency-live-payload-test/service.json to name 0a5df5d502c7885291080f4a42c6a4d0a95c4554
    5. POST http://127.0.0.1:33421/api/autonomy/start     (remove the kill switch)
    6. report the drift verdict again
  dry run — nothing was been changed. Re-run with --execute to arm the switch, schedule the restart and wait for the new process.
```

The command that executes it: `AGENCY_CONTROL_TOKEN=dso.<secret> node tools/restart_service.js --execute`

**The credential.** Arming the kill switch needs the `control` scope. The owner token cannot arm it — the control scope belongs to `dso` and `orch` (`server.js:113-123`). A `dso` control credential is provisioned locally for it (`node tools/agency_credentials.js provision dso`); the secret never appears in a document. The tool never touches the kill switch's file itself: it asks the office's API (`POST /api/autonomy/stop`, `POST /api/autonomy/start`).

**PRECONDITION — must be proven before `--execute` is run.** The unit the tool restarts must be the same instance that owns the boot record and the board's API base. Three facts must agree:

1. `virtual-office.service` must be the instance listening on the API base the tool will post to (`plan.apiBase` in a fresh dry run);
2. that instance's state directory must be the one the tool reads the boot record from (`plan.recordFile` → `service.json` under that instance's `AGENCY_STATE_DIR`);
3. the `dso` credential must live in the credential store that same instance reads — the office has one owner of its paths (`office-paths.js`; proof: `office_paths_test.js`, 43/0), so a credential provisioned against a different state directory is a credential the office never reads.

Today these three do not agree (§7). Note the dry run quoted above was taken when the tree was `0a5df5d`; the tree has since moved to `1ad48df`, so the expected SHA in a fresh plan is the tree's current HEAD.

## 4. Post-deployment verification

Commands, after the tool returns exit code 0 (`<BASE>` is the API base the fresh plan printed):

```bash
node tools/restart_service.js --dry-run
node tools/service_drift_check.js
systemctl is-active virtual-office.service
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<BASE>/api/agency/health
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<BASE>/api/agency/state
curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:<BASE>/api/autonomy/status
```

A passing result must say all of this:

- The tool printed `restart complete — the office is serving the tree's code again`, named the boot record and the new commit, and reported the verdict again (runbook procedure 1); exit code 0.
- **The drift verdict names the tree's commit**: `clean (serving 1ad48df, tree 1ad48df)`, and `service_drift_check.js` prints **33 passed, 0 failed** — the two STALE failures are gone. A fresh plan's expected SHA is the tree's current HEAD.
- **The office answers on the same port with the same state**: `/api/agency/state` shows the same board — the same task ids and statuses — and `/api/agency/health` answers on the base the plan printed, so the restart served the instance it was meant to serve and not a second office.
- `/api/autonomy/status` shows the kill switch removed: the office is not parked.

## 5. Rollback and recoverability (DevOps/SRE owns this)

- The tree is committed and clean, so a rollback is a revert back to the serving commit `d0d4dfd`, committed, then the same sanctioned restart (`--execute`); the Orchestrator owns the commit, and this record names the point to return to. The office's own rule protects it: the tool refuses to restart a tree that holds uncommitted serving code (`refused_uncommitted`), so a restart always lands on a committed tree — a rollback that was not committed is refused rather than boots a tree nobody can reproduce, and once it boots the boot record names the rollback commit, which is the proof of what is being served.
- The kill-switch file `.autonomy_stop` is gitignored (`.gitignore` line 6), so arming the switch never dirties the tree and never appears in `git status --porcelain`. The tool does not write that file at all — it asks the office's API.
- State is never rolled back from git: the server owns `state/` in memory and rewrites it, and a corrupt state file is restored from a known-good backup and repaired by the office's own migration, never by a checkout. A restart aborts every in-flight tick and running subagent, so a rollback is scheduled, not immediate: the transient unit fires after the current turn ends.

## 6. Checks run

Verbatim, with the command that produced each line:

```text
node tools/sop-consistency-check.js   -> 307 passed, 0 failed
node tools/agency_rules_test.js       -> 146 passed, 0 failed
node tools/agency_transition_test.js  ->  99 passed, 0 failed
node tools/project_pipeline_test.js   -> 119 passed, 0 failed
node tools/bridge_test.js             ->  44 passed, 0 failed
node tools/office_paths_test.js       ->  43 passed, 0 failed
node tools/queue_check.js             ->  10 passed, 0 failed
node tools/metrics_scope_test.js      ->  27 passed, 0 failed
node tools/service_drift_check.js     ->  31 passed, 2 failed   (both failures are the STALE verdict)
node tools/task_citation_check.js     ->  10 passed, 26 failed   (not this task's area; a separate defect)
```

Tree state: `git status --porcelain` empty (clean), HEAD `1ad48df`.

## 7. Risks, blocker and follow-ups

- **The restart was NOT executed in this tick.** The release is STAGED, not deployed.
- Why: the tool's step 5 posts the kill-switch disarm to the pre-restart API base, and the tool restarts the systemd unit — while the tick's board instance runs under a different PORT (`33421`) and a different state directory (`/tmp/agency-live-payload-test`) than that unit's (`9012`, `state/`).
- An execution would therefore arm the switch on the live instance, restart a different instance, and leave the switch armed (a parked office) because the proof would never arrive: the restarted unit writes its boot record to its own state directory, so the record the tool waits on never names the tree's commit — `not_proven`, and the disarm never runs.
- The fix: the tick's instance must be started by the same unit the tool restarts, or the tool must be pointed at the unit that owns the live instance's state directory and port.
- Until then, stale serving code is what kills live delegates: every tick runs against `d0d4dfd` while the tree holds `1ad48df`. Follow-up: run `node tools/ui_verify.js` if any of the 65 changed files is under `public/`; the `task_citation_check.js` failures are a separate defect, not addressed here.

## 8. Orchestrator verification — runtime evidence, 2026-12-05

The Orchestrator measured the instance mapping on this host while this record was written, and it sharpens §7 into two concrete changes:

- **Seven processes serve this root.** The systemd unit `virtual-office.service` (MainPID 1301682, `PORT=9012`, `WorkingDirectory=/home/opencode/virtual-office`, no `AGENCY_STATE_DIR` in the unit environment, so it uses the default `<root>/state`) and six harness-started instances on 127.0.0.1 ports 32849, 33421, 39743, 43279, 44411, 44597, each started as `touch .autonomy_stop && env AGENCY_STATE_DIR=/tmp/agency-live-payload-test … node server.js`. The instance whose verdict is STALE is the one the boot record names: `/tmp/agency-live-payload-test/service.json` holds `{sha d0d4dfd, pid 3820804}`, and pid 3820804 listens on 127.0.0.1:39743.
- **The unit is not the stale one.** The unit's own boot record `/home/opencode/virtual-office/state/service.json` names **0a5df5d** (pid 1301682, written 2026-12-05T15:46:00Z): the production office was restarted onto `0a5df5d` and is one **docs** commit behind the tree (`1ad48df`), so its own verdict would read `moved`, not `stale` — the one verdict `restart_service.js` refuses to restart for (`tools/restart_service.js:199-217`). The stale instance is the tick's own harness instance, which no systemd unit owns.
- **The kill switch is one file for every instance.** `server.js:79` puts it at `<office root>/.autonomy_stop`, not in the state directory. It does not exist at the moment of this record, so the tool's step 1 would create it and the tool's step 5 (`POST /api/autonomy/start`) would remove it. Because step 4 waits for a boot record the restarted unit does not own, that file would survive the run: the office's autonomy would be off and no further tick would run until somebody removed it.
- **What makes the release deployable** — two changes, both in the office's own code, neither a matter of taste:
  1. the tool must be able to name the unit, port and state directory of the instance the verdict names — it has no `--service` flag today (`tools/restart_service.js:63`, flag parsing at `449-455`), so it can only ever restart `virtual-office.service`;
  2. the harness must start its instance under a unit the tool can restart, or the office must run one instance per state directory under one unit.
- Until both hold, the honest state of this release is the one the Status line says: **staged, not deployed**.
