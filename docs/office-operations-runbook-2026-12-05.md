# Office operations runbook and SLA monitoring — 2026-12-05

## Scope

This runbook covers how the office's own service is watched, repaired and reported on. It was written from the source in `/home/opencode/virtual-office`.
The code in the office root is the source of truth. The precedence is fixed: the code wins, `docs/agency-decisions.md` is the authority, the SOP is the procedure, the role guidelines are role detail (`AGENTS.md:426-429`). `docs/sop-virtual-office.md` and `docs/role-guidelines.md` are ratified and in force (`AGENTS.md:418-424`, owner ratification D8 of 2026-10-26, re-affirmed 2026-10-30) and they do not override `AGENTS.md`, the decisions register or the code.
The board API is the source of truth while the server runs. Do not read `state/agency.json` directly (`AGENTS.md:88-90`, `server.js:1315`). The office listens on port 9012 and binds the loopback interface (`server.js:7`, `deploy/virtual-office.service:10-13`).

## What the office is made of

- `server.js` — the HTTP surface: board API, autonomy routes, console; writes the boot record and builds the tick prompt (`server.js:1690-1710`).
- `agency.js` — the board engine: phases (`agency.js:92`), phase roles (`agency.js:104-112`), gates (`agency.js:115-126`), status vocabulary and lanes (`agency.js:406`, `agency.js:432-436`), metrics (`agency.js:2642-2781`), workload (`agency.js:1326-1353`).
- `credential-store.js` — the one owner of the credential rule: digest, comparison, store reader and writer, permission rule, the owner's local plaintext copy (`credential-store.js:1-194`).
- `office-paths.js` — the one owner of the office's paths: state directory, credential store, owner secret file (`office-paths.js:77-97`).
- `task-id.js` — the one owner of a task id's shape and derivation (`task-id.js:1-45`).
- `service-drift.js` — the drift verdict: what the office serves against what the tree holds (`service-drift.js:104-173`).
- `office-checks.js` — the check inventory and the sweep that runs it (`office-checks.js:88-158`, `office-checks.js:259-279`).
- `deploy/virtual-office.service` — the systemd unit (`deploy/virtual-office.service:1-23`).
- `tools/restart_service.js` — the office's own restart tool (`tools/restart_service.js:1-49`).
- `tools/agency_credentials.js` — the only provisioning surface for API credentials (`tools/agency_credentials.js:3-25`).
- `tools/sop-consistency-check.js` — the document and knowledge-graph consistency check (`tools/sop-consistency-check.js:1-16`).
- `tools/service_drift_check.js` — the drift harness inside the office's sweep (`office-checks.js:122`).

## Operating procedures

### 1. The service is stale (the drift verdict says `stale`)

**TRIGGER.** Serving code moved, so the running process holds code the tree no longer has (`service-drift.js:113-118`). The tick's state block prints `service_drift = STALE (serving <sha>, tree <sha>; serving code changed: <files>)` (`server.js:1354`, `service-drift.js:166-168`).
**COMMAND.** `node tools/restart_service.js --dry-run`, then `AGENCY_CONTROL_TOKEN=dso.<secret> node tools/restart_service.js --execute` (`tools/restart_service.js:35-45`, `tools/restart_service.js:463-469`).
**GOOD OUTCOME.** The tool prints `restart complete — the office is serving the tree's code again`, names the boot record and the new commit, and reports the verdict again (`tools/restart_service.js:419-441`). Exit code 0 (`tools/restart_service.js:47-49`).
**IF IT FAILS.** It refuses before touching anything: `refused_uncommitted` when the tree holds uncommitted serving code (`tools/restart_service.js:314-320`), and `refused_clean`, `refused_moved`, `refused_unknown` when the verdict is not `stale` (`tools/restart_service.js:199-222`). Under `--execute` it can fail with `arm_failed`, `schedule_failed`, `not_proven` or `disarm_failed` (`tools/restart_service.js:342-417`); the exit code is 1.
**RECOVERY.** After the switch is armed the office stays parked on any failure: the switch is left armed and the tool prints `POST http://127.0.0.1:9012/api/autonomy/start` (`tools/restart_service.js:282-292`). The office's rule is to commit before restarting, so the recovery point is the last commit in the office tree (`tools/restart_service.js:312-320`). The proof of what is served is the boot record `state/service.json` (`service-drift.js:32`).

### 2. The service is down

**TRIGGER.** `systemctl is-active virtual-office.service` does not answer `active` (the restart tool probes exactly that, `tools/restart_service.js:271-272`), or `state/service.json` names no current commit (`service-drift.js:139-160`), or the API stops answering.
**COMMAND.** `systemctl status virtual-office.service`, then `systemctl restart virtual-office.service`. The unit is `virtual-office.service` (`deploy/virtual-office.service:1-23`); `/bin/systemctl restart virtual-office.service` is the command the restart tool schedules (`tools/restart_service.js:147-156`), and the operator command is recorded in `docs/office-service-restart-2026-11-27.md:22`.
**GOOD OUTCOME.** The unit is active again (`Restart=always`, `RestartSec=5`, `deploy/virtual-office.service:17-18`), the boot record names the tree's commit (`server.js:1695`), and `GET /api/agency/health` answers (`server.js:3992-4010`).
**IF IT FAILS.** The office refuses to start on a broken credential store and exits 1 with `[auth] refusing to start: <reason>` (`server.js:4168-4176`). The journal is the evidence for a unit that ran and vanished (`docs/office-service-restart-2026-12-02.md:18`). The delegated DevOps/SRE bash permission covers `systemctl is-active*` and `systemctl status*` but not `systemctl restart`, so a restart in an unattended tick is the tool's scheduled unit, not a delegate's command (`AGENTS.md:318-320`).
**RECOVERY.** A kill switch armed before the boot belongs to the restart that brought the process up, and the new process removes it; one armed after the boot is a deliberate parking and is left alone (`server.js:1702-1703`). See what the last tick left behind with `git -C /home/opencode/virtual-office status --porcelain` (`server.js:1314`) and commit the serving files before the next restart (`tools/restart_service.js:314-320`).

### 3. A credential is missing, unreadable, or must be provisioned

**TRIGGER.** The office refuses to start with `credential directory <dir> must be mode 0700` or `credential file <file> must not be readable by group or other` (`credential-store.js:149-184`, `server.js:4168-4176`), or the store cannot be read, or a call is refused with `invalid_token` (`server.js:247`).
**COMMAND.** `node tools/agency_credentials.js list | provision <id> | rotate <id> | revoke <id> | unrevoke <id>`, one command at a time (`tools/agency_credentials.js:5-11`, `tools/agency_credentials.js:175`). The permission fix the code prints is `chmod 700 <dir>` and `chmod 600 <file>` (`credential-store.js:159-160`, `credential-store.js:173-174`).
**GOOD OUTCOME.** `list` shows the principal with `revoked` `no` (`tools/agency_credentials.js:91-106`); the store is `state/credentials.json`, 0600 inside a 0700 directory — the writer applies the mode rather than asking for it (`office-paths.js:77-79`, `credential-store.js:90-135`).
**IF IT FAILS.** The CLI refuses to write when the permissions are wrong and prints the `chmod` line; the check runs before every command, `list` included (`tools/agency_credentials.js:186-191`). `provision` refuses an id that is already provisioned (`tools/agency_credentials.js:110-112`) and an id outside the roster (`tools/agency_credentials.js:84-87`). A malformed store is fatal to the office: it never starts on "no credentials means open" (`server.js:191-196`).
**RECOVERY.** Revoke the lost principal and provision it again (`tools/agency_credentials.js:146-172`). The store holds one sha256 digest per principal; the plaintext is never stored (`credential-store.js:5-7`, `tools/agency_credentials.js:12-15`). Read the owner's secret with `$(cat <OWNER_SECRET_FILE>)` and never print it, write it into a file, or put it in a report (`server.js:1243-1244`). The owner's local copy is `~/.config/virtual-office/owner.secret`, mode 0600 (`office-paths.js:82-84`, `tools/agency_credentials.js:72-75`).

### 4. A task is held in the review lane, or a status write was refused

**TRIGGER.** A task holds status `review`: the work is finished and waits for a verdict (`agency.js:401-406`, `agency.js:432-436`). A refused write answers 409 with a reason: `completion_requires_advance`, `not_an_acceptor`, `self_acceptance_forbidden`, `gate_pending`, `invalid_transition`, `not_the_executor`, `missing_deliverable`, `missing_deliverable_ref` (`agency.js:2218-2306`, `server.js:3602-3620`).
**COMMAND.** The board commands, copied from the tick prompt (`server.js:1305-1308`): submit `curl -s -X POST -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"status":"review"}' http://127.0.0.1:9012/api/agency/task/<TASK_ID>/status`; accept the same call with `-d '{"status":"done"}'`; request changes with `-d '{"status":"in_progress"}'`; record output with `curl -s -X PATCH -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" -H "Content-Type: application/json" -d '{"deliverable":{"kind":"doc","summary":"what it produced","ref":"path/to/the/artifact"}}' http://127.0.0.1:9012/api/agency/task/<TASK_ID>`. The secret file is `~/.config/virtual-office/owner.secret` unless `AGENCY_OWNER_SECRET_FILE` names another path (`office-paths.js:82-84`).
**GOOD OUTCOME.** The lane closes with 200. A `done` write carries a deliverable whose summary is set and whose ref resolves (`agency.js:2254-2273`). A task in the last phase closes through advance with a deliverable instead (`agency.js:2050-2094`).
**IF IT FAILS.** `gate_pending` means the phase's gate is unsigned: its approver role signs it through `POST /api/agency/approve` (`agency.js:115-126`, `agency.js:2412-2472`, `server.js:3515-3538`). `self_acceptance_forbidden` means the executor tried to accept its own work; only the client, the Orchestrator or the Product Owner accepts (`agency.js:155-156`, `agency.js:2230-2239`). `missing_deliverable_ref` means a code deliverable carries no commit in `ref` (`agency.js:2265-2267`).
**RECOVERY.** Changes requested return the task to `in_progress`, set `acceptanceStatus` to `changes_requested` and mark the delivery a defect (`agency.js:2326-2343`). The deliverable and its ref are the record; the board is the only thing that changes.

### 5. The sop-consistency guardrail is red (the knowledge-graph part)

**TRIGGER.** The tick's state block prints `sop_consistency = N passed, M failed` (`server.js:1351`). The graph guard fails with `knowledge graph is built :: graphify-out/graph.json not found` (`tools/sop-consistency-check.js:559-563`) or `knowledge graph describes this site's own modules (N) :: missing [...]` (`tools/sop-consistency-check.js:564-572`).
**COMMAND.** `graphify update .`, then `node tools/sop-consistency-check.js`. The refresh spelling is ambiguous in the repo: the tick prompt names `graphify update .` as the pass that needs no API key (`server.js:1322`, `docs/office-check-inventory-2026-12-03.md:276`), while `AGENTS.md:13` and `tools/sop-consistency-check.js:583` require the string `graphify . --update` to be present in `AGENTS.md` and in the tick prompt.
**GOOD OUTCOME.** The check prints `N passed, 0 failed` and exits 0 (`tools/sop-consistency-check.js:772-777`).
**IF IT FAILS.** The failing label names the module the graph does not mention. The defect is the graph, not the check: refresh the graph and run the check again (`docs/office-check-inventory-2026-12-03.md:272-282`).
**RECOVERY.** Only `graphify-out/graph.json` and the documents the check reads are touched (`tools/sop-consistency-check.js:35-37`, `tools/sop-consistency-check.js:551`). The board is not affected.

### 6. The day's token spend is at or over budget

**TRIGGER.** A role is pinned at its cap: measured spend for the day `>= roleTokenBudget`, so `tokenExhausted` is true and the role takes no more work until the next local day (`agency.js:214-230`, `agency.js:160-165`, `AGENTS.md:50-51`). The tick block marks it `(EXHAUSTED - do not delegate here)` (`server.js:1385-1394`) and the briefing raises it as an authority item (`briefing.js:72-83`). The global backstop refuses the tick with reason `daily_token_budget` when `spentToday >= dailyTokenBudget` (`server.js:465`, `server.js:881-900`, `server.js:1141-1151`). The orchestrator lead is uncapped (`agency.js:202-203`).
**COMMAND.** Read the figures with `curl -s -H "X-Agency-Token: owner.$(cat <OWNER_SECRET_FILE>)" http://127.0.0.1:9012/api/autonomy/budget` and the same header against `http://127.0.0.1:9012/api/agency/workload` (`server.js:3134-3139`, `server.js:3465-3468`). To change a cap, `POST /api/autonomy/budget` with `{"roleTokenBudget": <n>}` or `{"dailyTokenBudget": <n>}` (`server.js:3141-3173`).
**GOOD OUTCOME.** The budget route answers with the applied values (`server.js:3168-3169`); `GET /api/agency/workload` shows `tokenExhausted` false for the role (`agency.js:1335-1351`); the tick block stops marking the role exhausted.
**IF IT FAILS.** The budget POST needs the `control` scope (`server.js:3142`). `control` belongs to `devops_sre` and `orchestrator_lead` (`server.js:113-120`); the owner token carries `board`, `client` and `re-pair` only (`server.js:121-123`). Ask a control-scoped principal.
**RECOVERY.** The cap resets at the next local day (`agency.js:160-165`). The change is runtime state: the budget object is not written to disk, so a restart returns the environment values `AGENCY_ROLE_TOKEN_BUDGET` and `OFFICE_DAILY_TOKEN_BUDGET` (`agency.js:175`, `server.js:435-467`). Only the counters in `state/usage.json` are persisted (`server.js:82`, `server.js:609`).

## SLA and monitoring

**Velocity.** Points committed and completed per sprint, with the sprint's defect count and defect rate (`agency.js:2676-2692`). Route: `GET /api/agency/metrics` (`server.js:3433-3451`), computed by `agency.metrics()` (`agency.js:2642`). No threshold is configured in the code; the briefing's on-track marker compares done tasks against total tasks at 0.5 (`briefing.js:145-147`).
**SLA.** `completedOnTime` over `completedTotal`, reported as `compliance`; a task is on time when it has no `dueAt` or `completedAt <= dueAt` (`agency.js:2705`, `agency.js:2747-2751`). Route: `GET /api/agency/metrics`. No threshold is configured in the code: the office computes and reports the ratio, and no task fails on it.
**Lead time.** Mean hours from `startedAt` to `completedAt` over the done tasks, with the sample count (`agency.js:2694-2699`, `agency.js:2724`). Route: `GET /api/agency/metrics`. No threshold is configured in the code.
**Utilisation.** Total load hours over total capacity hours, with the roles whose load exceeds their capacity (`agency.js:2701-2703`, `agency.js:2725-2730`). Route: `GET /api/agency/metrics`, and per role `GET /api/agency/workload` (`server.js:3465-3468`, `agency.js:1326-1353`). The threshold the code states is per role: over-allocated means `loadHours > capacityHours` (`agency.js:2729`).
**Per-role token budget.** Tokens spent today per role, the cap, the ratio and the exhausted flag (`agency.js:2731-2745`, `agency.js:214-230`). Routes: `GET /api/agency/metrics` and `GET /api/agency/workload`. The cap is `AGENCY_ROLE_TOKEN_BUDGET`, otherwise 4,000,000 tokens per role per day (`agency.js:175`, `AGENTS.md:50`); the orchestrator lead is uncapped (`agency.js:202-203`). The threshold is the cap itself: a role is exhausted at `used >= roleTokenBudget` (`agency.js:225`).
**Health and stuck subagents.** Provider health, this office's own stuck children, the model router's state, the queue depth and the autonomy counters (`server.js:3992-4010`). Provider health is probed from the office's own autopilot session (`server.js:2557-2581`). A stuck subagent is a child of this office's own tree whose parent failed or was interrupted (`server.js:2634-2648`). Route: `GET /api/agency/health`. The code states a stall threshold of 5 minutes (`stalledDelegateMinutes: 5`, `server.js:455`); no threshold is configured on the number of stuck children.
**The office's own checks.** The sweep runs the inventory every 15 minutes (`office-checks.js:50`, `office-checks.js:88-137`). The last verdict is served by `GET /api/agency/checks` (`server.js:3415-3431`); its phase is `not run`, `sweeping`, `swept` or `cut short` (`office-checks.js:312-323`). A check that did not run is a failed check (`AGENTS.md:131-134`).
**Autonomy counters.** Steps today against `maxStepsPerDay`, ticks in the last hour against `maxTicksPerHour`, and the refusal reasons by cause (`server.js:3176-3206`). Route: `GET /api/autonomy/status`. The caps are 100,000 steps a day and 6 ticks an hour (`server.js:449`, `server.js:456`); those caps are the thresholds.

## Limits

- This runbook was written from the source only. The live behaviour of the running office was not checked: no route was called, no tool was run, no service was restarted.
- It does not prove this host's drift verdict is `clean`. Read it from the tick's state block or from `state/service.json` (`service-drift.js:32`).
- The graph refresh command is ambiguous in the repo, as procedure 5 records. Both spellings are given; the operator uses the one that works on the host.
- The SLA, lead-time and velocity sections say what is measured, not what is good. The code sets no threshold for any of them.
- Not covered: the systemd unit's own deployment, the owner channel, the interoffice bridge and the project pipeline. Each has its own module and its own gate.

## Sources

- `server.js`, `agency.js`, `credential-store.js`, `office-paths.js`, `task-id.js`, `service-drift.js`, `office-checks.js`, `briefing.js`
- `deploy/virtual-office.service`
- `tools/restart_service.js`, `tools/agency_credentials.js`, `tools/sop-consistency-check.js`, `tools/service_drift_check.js`
- `AGENTS.md`
- `docs/office-service-restart-2026-12-02.md`, `docs/office-service-restart-2026-11-27.md`, `docs/office-check-inventory-2026-12-03.md`
