# Office service restart — 2026-11-27

Result (one line): The office had been serving code from **2026-11-19** — the deliverable-ref guard committed on 2026-11-22 was never live, and it had already cost two task closures on a file that does not exist; the service was restarted, the guard is now enforced by the running office (verified live), and the owner channel was made unable to take a tick down with it.

## Current state of the office (measured 2026-11-27, 00:50–01:20 CST)

- **Board:** 203 tasks, **all `done`**. No `ready`, no `in_progress`, no `backlog`. No task in the review lane. No open escalation (8 raised, all resolved). Gates present: `Development → design_approval`, `Deployment → security_signoff`, neither pending. Current sprint *Router routing rule* is completed with 0 open tasks.
- **Office git:** HEAD was `44914a9` at the start of the tick, tree clean, nothing pushed. New commits this tick: `5c14993` (the channel fix below).
- **Serving process before the restart:** `virtual-office.service`, MainPID **2278641**, started **2026-11-19 04:06:08 CST** (`ExecMainStartTimestamp`, `NRestarts=1`), i.e. **7 days 20 hours** of uptime without a restart.
- **HEAD when that process started:** `1835bd4` ("fix(router): close the three defects the independent review found").
- **Commits since the process started:** `cd7b9d7` (docs), `9cefdfd` (docs), `9ecfd68` (**code**), `44914a9` (docs). The code drift was `agency.js` (+23), `deliverable-ref.js` (+94, new file), `tools/agency_transition_test.js` (+4/−1), `tools/deliverable_ref_check.js` (+113). The office therefore served an **8-day-old** `agency.js` with **no** `deliverable-ref.js` at all.
- **The rule the office was not enforcing:** `deliverable-ref.js` refuses a deliverable ref that names no file in the office root, with reason `unresolved_deliverable_ref`. The office's own decision `D12.3` states the principle for the model ladder: *"A change that is not followed by a restart leaves the office serving the old [ladder] while the file says otherwise."* The same held for this guard.
- **Cost of the drift, already paid:** `task_jze0xl` (the 2026-11-23 watch) closed on **2026-11-24 03:36** with `ref: docs/token-watch-2026-11-24.md` — a file that has never existed in any commit of this repository (`git log --all`). The guard that would have refused it was already committed (2026-11-22 21:03) and was not being served.

## What was done

**1. The restart (the fix for the stale code).**

- Before touching the service: the check suite was run against the tree that the service would load — `sop-consistency-check` 307/0, `agency_rules_test` 99/0, `agency_transition_test` 65/0, `deliverable_ref_check` 18/0, `office_paths_test` 17/0, `queue_check` 10/0, `metrics_scope_test` 27/0, `project_pipeline_test` 117/0, `bridge_test` 44/0 — **758 passed, 0 failed**.
- The board state was copied to `/tmp/opencode/agency.json.bak-2026-11-27` (1,213,908 bytes) before the restart, so a bad state load could be undone.
- `systemctl restart virtual-office.service` at **00:58:12 CST**. The old process stopped cleanly (`Deactivated successfully`), the new one came up as MainPID **3003082** with `ExecMainStartTimestamp = 2026-11-27 00:58:12 CST`, and the startup log shows every subsystem back: autonomy, dispatcher, the token watch, and the owner channel.
- **The board survived the restart:** 203 tasks, all `done`, the same task ids as the backup, both gates present, 0 open escalations, sprint completed.
- **The guard is now enforced by the running office.** A live probe against the restarted service — `PATCH /api/agency/task/task_5lw29k` with `ref: docs/__no_such_file__.md` — was **refused**: HTTP **409**, `reason: unresolved_deliverable_ref`, *"the deliverable ref \"docs/__no_such_file__.md\" names no file in the office root"*. The probe was refused before any mutation, so the task still carries its original deliverable (`ref: docs/token-watch-2026-11-26.md`, `at: 1795710581605`). Before the restart the same code path would have accepted it.
- **A second restart at 01:03:48 CST** (MainPID **3007902**) loaded the channel fix below into the serving process. After it: the board was still whole (203 tasks, all `done`, the same task ids as the pre-restart backup, 0 open escalations) and the guard still refused the probe with the same 409.

**2. The owner channel could take the office down with it (found while announcing the restart).**

- `POST /api/client/notify` answered **HTTP 400 `invalid_request` / "fetch failed"** — twice. The office could not tell the owner anything.
- The journal shows what that costs: **2026-11-27 00:06:30** — `[autonomy] tick failed: fetch failed`. The tick did its work; the notification at the end of it threw, and the office recorded the tick as failed. The same shape after the restart at **00:58:28** (`[autonomy] startup tick failed: fetch failed`).
- The transport fails intermittently from this host: Node's `fetch` to `api.telegram.org` timed out (ETIMEDOUT) twice, then answered `404` twice in the same minute; `https.get` timed out in the same minute; `curl -4` answered `404` in 0.82 s; `curl -6` has no route at all.
- **Fix (committed `5c14993`):** `client.js` `api()` now answers with a verdict and **never throws**, retries a transient failure once, does not retry a permanent one, and gives every call a 15-second deadline; the long poll carries its own 40-second deadline, above the 25-second hold Telegram asks for. `tools/client_channel_test.js` proves the invariant without a network — **13 passed, 0 failed** — and the full suite is **758 passed, 0 failed** with the change in place.
- **Verified live after the 01:03:48 restart:** the same `POST /api/client/notify` that used to answer **400 `invalid_request` / "fetch failed"** now answers **409** with a clean verdict — `{"ok": false, "error": "channel_unreachable: ETIMEDOUT"}` — and the caller keeps running. The message itself was still not delivered: the transport timed out on both attempts, so the retry did not save it this time. The office lost a message, not a tick; that is the whole difference the fix makes.
- The announcement of the restart itself could not go out over Telegram; it was carried by the tick checkpoint and by this record instead.

## Findings

### Finding 1 — A code change reaches the serving process only at a restart, and nothing in the office notices

**Claim:** the office has no drift detection. `9ecfd68` sat committed and unserved for **5 days**, and the harm it was written to prevent happened anyway on 2026-11-24.

**Source:** `systemctl show virtual-office.service` (`ExecMainStartTimestamp` 2026-11-19 04:06:08, `NRestarts=1`); `git log --since='2026-11-19 04:00'`; `docs/agency-decisions.md` §D12.3.

**Expected effect:** none until something checks. Every future code fix carries the same delay, and the delay is silent.

**Risk:** a task can close on a claim nobody can open — the exact failure the guard was written for — while the office's own board says the guard is in place.

**Proposal (not applied here):** the office should learn its own drift — record the commit SHA at boot and report a mismatch in the tick's state block, so the lead sees "the service is serving an old commit" instead of finding out from a bad closure. That is a change to `server.js` and belongs in a planned task with its own check, not in a tick that found the drift by accident.

### Finding 2 — The guard resolves one root, and the office's rules allow a deliverable in another repository

**Claim:** `deliverable-ref.js` resolves every ref against the office root alone. The office's own tick brief allows a task whose brief names another repository (the client repo) to write and commit there, with the ref recorded relative to *that* root — the guard would refuse such a ref as "names no file in the office root".

**Source:** `deliverable-ref.js` (`path.resolve(OFFICE_ROOT, value)`); the tick brief's client-repository exception. Measured against the board: of the **104** closed tasks that carry a path-style ref, **64** resolve under the office root, **34 resolve under `/home/lims`** (the LIMS working repository, which is on this host), **1** under `/home/stocks/virtual-office` (the stockbroker site, `task_l3nwbm`), and **5** name files that exist nowhere on this host any more (the LIMS Go tree was later replaced by the TypeScript frontend).

**Expected effect:** **35 of the 104 closed deliverables live outside the office root**, and the guard would refuse every one of them. A task that delivers into the LIMS repository or the stockbroker repository cannot record its deliverable.

**Risk:** a hard block on a legitimate deliverable, with an error message that says "names no file in the office root" when the file exists in the repository the task was told to write in. The 5 refs that exist nowhere are closed history and are not affected.

**Not established:** whether a task for another repository is planned; the board carries none in any status.

**Proposal (not applied here):** the guard needs to know which root a task's deliverable belongs to before it can resolve a ref against it. That is a design decision about the deliverable contract, not a patch.

### Finding 3 — The Telegram transport failure is real, intermittent, and its mechanism is not established

**Claim:** Node's TLS path to `api.telegram.org` times out from this host while `curl` on the same host answers in under a second, in the same minute. The mechanism is **not established**: `fetch` and `https.get` timed out, `curl -4` worked, `curl -6` had no route; no layer was isolated.

**Source:** the four probes above; the two `fetch failed` entries in the journal (`2026-11-27 00:06:30`, `00:58:28`).

**Expected effect:** with `5c14993` the office loses a notification instead of a tick, and one transient failure is ridden out. Confirmed live at 01:0x: the notification call returned a verdict while both attempts timed out.

**Risk:** the underlying path is still unreliable. The fix removes the consequence, not the cause, and the cause is not yet known. The owner was not told anything over Telegram during this tick; the tick checkpoint and this record are the only channels that carried it.

## What the office should not do

- **Do not restart `virtual-office.service` while a tick is in flight.** The restart kills the tick's provider-verdict wait (the tick is never recorded as served) and the new process's startup tick prompts the running session, which cuts the turn that is doing the work — this tick lost its first turn to exactly that. Restart between ticks, or accept that the tick in flight ends.
- **Do not let the owner channel throw again.** `client.js` answers with a verdict; a notification failure is a lost message, not a failed tick.
- **Do not re-open the historical refs of the other repositories.** 35 closed deliverables live outside the office root, by the office's own rule; the guard does not judge them again, and none of them is a task in flight.
- **Do not treat the restart as the fix for drift.** The restart cleared today's drift. Nothing detects the next one (Finding 1).
- **Do not re-derive the numbers in this record**: the process start time, the commit list and the probe response are the evidence, and they were measured at 00:50–01:20 CST on 2026-11-27.
