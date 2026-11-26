# Office service restart — 2026-11-27

Result (one line): The office had been serving code from **2026-11-19** — the deliverable-ref guard committed on 2026-11-22 was never live, and it had already cost two task closures on a file that does not exist; the service was restarted, the guard is now enforced by the running office (verified live), the owner channel was made unable to take a tick down with it, the cause of the channel's connection failure was isolated and fixed (Node's 250 ms address-attempt window against a ~269 ms handshake), the office now reports its own drift instead of discovering it from a bad closure, and the deliverable contract for work in another repository was decided by the owner (`dec_vz6lz`: qualified ref) and is now implemented.

## Current state of the office (measured 2026-11-27, 00:50–01:20 CST)

- **Board:** 203 tasks, **all `done`**. No `ready`, no `in_progress`, no `backlog`. No task in the review lane. No open escalation (8 raised, all resolved). Gates present: `Development → design_approval`, `Deployment → security_signoff`, neither pending. Current sprint *Router routing rule* is completed with 0 open tasks.
- **Office git:** HEAD was `44914a9` at the start of the tick, tree clean, nothing pushed. New commits this tick: `5c14993` (the channel verdict fix below), `67d1211` (the transport fix below), `fdcb033` (the drift detection below), and this record's own commits.
- **Serving process before the restart:** `virtual-office.service`, MainPID **2278641**, started **2026-11-19 04:06:08 CST** (`ExecMainStartTimestamp`, `NRestarts=1`), i.e. **7 days 20 hours** of uptime without a restart.
- **HEAD when that process started:** `1835bd4` ("fix(router): close the three defects the independent review found").
- **Serving process now:** MainPID **3028932**, started **2026-11-27 01:35:34 CST** (`NRestarts=0`) — the process that serves `fdcb033`, the drift detection, and `67d1211`, the transport fix.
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

**3. The channel's connection failure had a mechanism, and it is fixed (`67d1211`).**

- The four probes in section 2 are now explained. Node 20 turns on Happy Eyeballs by default — `net.getDefaultAutoSelectFamily()` is `true` and `net.getDefaultAutoSelectFamilyAttemptTimeout()` is **250 ms** — and this host needs longer: the TCP handshake to Telegram's IPv4 address `149.154.166.110:443` takes **~269 ms**. Node's own trace shows the abort: `connect/multiple: setting the attempt timeout to 250 ms` → `connection to 149.154.166.110:443 timed out` → `attempting to connect to 2001:67c:4e8:f004::9:443` → `ETIMEDOUT`. The IPv6 address has no route at all (`ip -6 route get` → "Network is unreachable"), so the fallback could never succeed; it only turned a 269 ms wait into a failure.
- Isolated by measurement, not inference: default `fetch` → **ETIMEDOUT in 308 ms**; `net.setDefaultAutoSelectFamilyAttemptTimeout(3000)` → **HTTP 404 in 814 ms**; `net.setDefaultAutoSelectFamily(false)` → **404 in 822 ms**; default again → **404 in 225 ms**. The last line is why the failure looked intermittent: it is a race between the handshake and a 250 ms window, not a broken route.
- **Fix:** `client.js` widens the attempt window to **3000 ms** at load. It is a process-wide `net` default, so it is set once and only ever widened, and the IPv6 fallback is left in place — the fix buys the working address time, it does not remove the second attempt.
- **Proof that it delivers:** a real send through the fixed module answered **`ok: true`, `message_id 326`, in 1251 ms** — the first successful owner-channel message of this tick. The check was extended to prove the setting, not just the code path (`tools/client_channel_test.js`: the window is wider than Node's 250 ms default, and the IPv6 fallback survives the widening) — **15 passed, 0 failed**; the full suite with the fix in place is **760 passed, 0 failed**.
- **Verified live against the serving process.** Everything was committed before the service was touched, then `systemctl restart virtual-office.service` at **01:20:48 CST** (MainPID **3019097**, `NRestarts=0`, active/running) — the third restart of this tick, the first one that loads the transport fix. The live `POST /api/client/notify` that used to answer **400 "fetch failed"** and then **409 `channel_unreachable: ETIMEDOUT`** now answers **HTTP 200** with `{"ok":true,"messageID":327}` in 4.96 s. The office can tell the owner things again, and the message that carried this result was itself delivered over that channel.
- **The board survived that restart too:** 203 tasks, all `done`, the same task ids as the pre-restart backup `/tmp/opencode/agency.json.bak-3-2026-11-27`, no task in `ready`, `in_progress`, `backlog` or the review lane, 8 escalations raised and all with a `resolvedAt` (0 open). The deliverable-ref guard still refuses the probe: `PATCH /api/agency/task/task_5lw29k` with `ref: docs/__no_such_file__.md` → **409 `unresolved_deliverable_ref`**, refused before any mutation.

**4. The office now knows what it is serving (`fdcb033`, `service-drift.js`).**

- Finding 1 below was recorded as a proposal. This tick applied it, with its own check. The office records the commit it booted with (`state/service.json`, written by the server at boot) and every tick's state block now carries a **`service_drift`** line — the commit being served, the commit the tree is on, and which files moved between them.
- **What counts as drift:** the office root's `*.js` modules, because those are the modules the process loads. `public/`, `prompt/` and `config/` are read per request, and `docs/`, `tools/` and `state/` are not part of the process at all — a documentation commit is reported as *moved*, not as staleness. A serving file that moved, committed or merely edited in the working tree, is **STALE**.
- The line the lead reads every tick: `service_drift = STALE (serving 0864f34, tree abc1234; serving code changed: server.js)`.
- The check `tools/service_drift_check.js` proves that the record round-trips, that the classification is right, that the three verdicts are right (`clean` / `moved` / `stale`), and **that the running office is not stale** — a check that cannot run is a FAIL, never a skip.
- **The defect proved itself on the way in.** Between this change being committed and the service being restarted, the check was red: the office had no boot record at all (`unknown`), which is the same blindness it had on 2026-11-19 → 2026-11-27. After the restart the check is green.
- **Verified live.** Fourth restart of the day, at **01:35:34 CST** (MainPID **3028932**, `NRestarts=0`) — the process that serves `fdcb033`. The boot record was written at boot (`state/service.json`: sha `4bdd61d`, pid 3028932), the verdict reads **`clean (serving 4bdd61d, tree 4bdd61d)`**, and `tools/service_drift_check.js` is **22 passed, 0 failed** — including "the running office is not serving older code than its tree".
- **The line reaches the lead.** The very next tick's state block carried `service_drift = "clean (serving 4bdd61d, tree 4bdd61d)"` — the drift verdict is now something the office says out loud every tick, instead of something a bad closure reveals eight days later.
- **The board and the channel survived the restart:** 203 tasks, all `done`, the same task ids as the pre-restart backup `/tmp/opencode/agency.json.bak-4-2026-11-27`, 0 open escalations; `POST /api/client/notify` → **HTTP 200**, `{"ok":true,"messageID":329}`.

## Findings

### Finding 1 — A code change reaches the serving process only at a restart, and nothing in the office notices — **closed this tick**

**Claim:** the office had no drift detection. `9ecfd68` sat committed and unserved for **5 days**, and the harm it was written to prevent happened anyway on 2026-11-24.

**Source:** `systemctl show virtual-office.service` (`ExecMainStartTimestamp` 2026-11-19 04:06:08, `NRestarts=1`); `git log --since='2026-11-19 04:00'`; `docs/agency-decisions.md` §D12.3.

**Expected effect:** none until something checks. Every future code fix carries the same delay, and the delay is silent.

**Risk:** a task can close on a claim nobody can open — the exact failure the guard was written for — while the office's own board says the guard is in place.

**Applied (section 4):** the office now records the commit it booted with and reports its own drift on every tick (`service_drift` in the tick's state block). A serving file that moved — committed or not — is STALE and says so in the lead's state block; `tools/service_drift_check.js` is the check, and it fails when the running office is stale. The office's own standard (D12.3) still holds: the fix makes the delay *visible*, it does not make the restart unnecessary.

### Finding 2 — The guard resolves one root, and the office's rules allow a deliverable in another repository — **closed this tick**

**Claim:** `deliverable-ref.js` resolves every ref against the office root alone. The office's own tick brief allows a task whose brief names another repository (the client repo) to write and commit there, with the ref recorded relative to *that* root — the guard would refuse such a ref as "names no file in the office root".

**Source:** `deliverable-ref.js` (`path.resolve(OFFICE_ROOT, value)`); the tick brief's client-repository exception. Measured against the board: of the **104** closed tasks that carry a path-style ref, **64** resolve under the office root, **34 resolve under `/home/lims`** (the LIMS working repository, which is on this host), **1** under `/home/stocks/virtual-office` (the stockbroker site, `task_l3nwbm`), and **5** name files that exist nowhere on this host any more (the LIMS Go tree was later replaced by the TypeScript frontend).

**Expected effect:** **35 of the 104 closed deliverables live outside the office root**, and the guard would refuse every one of them. A task that delivers into the LIMS repository or the stockbroker repository cannot record its deliverable.

**Risk:** a hard block on a legitimate deliverable, with an error message that says "names no file in the office root" when the file exists in the repository the task was told to write in. The 5 refs that exist nowhere are closed history and are not affected.

**Not established:** whether a task for another repository is planned; the board carries none in any status.

**Measured further (2026-11-27, this tick):**

- The refusal lands on the **deliverable write** itself — `agency.js:2805` (`setDeliverable`), and again on the transition (`agency.js:1984`) and on acceptance (`agency.js:2179`). A task delivering into another repository cannot record what it produced, so it can never be submitted and can never be closed: the block is on the work, not on the paperwork.
- All **35** external deliverables are `kind: doc` and are recorded as **repo-relative paths** — exactly the form the brief prescribes ("a path relative to that root"). Their task briefs are empty, and **no board field names a repository**: the office has nowhere to put the root it would need.
- **No collision today** — none of the 35 also exists under the office root — but both trees carry a `docs/` directory, so the same relative path can name two different files. An unqualified ref is therefore ambiguous the moment two repositories share a path.
- **Affected work today: none.** The board carries no task for another repository, so this is a latent block, not a lost task.

**Decision raised, not a patch (this tick): `dec_vz6lz`**, delivered to the owner over the owner channel. The guard needs to know which root a deliverable belongs to, and the shape of that answer changes the office's deliverable contract — the owner's call, not the tick's:

- **(b) Qualified ref (recommended)** — an external deliverable is recorded as `<repository>:<path>`, e.g. `lims:docs/13-deployment/operations-runbook.md`, resolved against a small registry of known repositories. Office-root refs are unchanged; the deliverable stays self-describing; the task shape does not move.
- **(a) Task declares its repository** — closest to the brief's wording (the task names the repo), but it changes the board's task shape and every task-creation path.
- **(c) Office root only** — drop the client-repository exception from the brief; every deliverable is an office-root file or a commit SHA. Simplest and safest, and it costs the office its ability to deliver documents into another repository.

**The implementation waits for the answer.** Nothing in the office's current work depends on it, and nothing was changed to pretend otherwise.

**Owner answer (2026-11-27):** the owner chose **(b) qualified ref** — *"Qualified ref (recommended)"*. The deliverable contract for work outside the office root is now `<repository>:<path>` against a small registry; office-root refs and commit SHAs keep their meaning exactly as before, and the task shape does not move.

**Applied (this tick):** the office now knows which tree a deliverable belongs to, and the ambiguity the finding named is gone — the same relative path can name two files in two repositories without either being ambiguous.

- The registry is `config/repositories.json` — a flat map of repository name to the directory that repository lives in (`lims`, `stocks`). Its path is owned by `office-paths.js` (`REPOSITORIES_FILE`, overridable with `AGENCY_REPOSITORIES_FILE`), the one place the office turns the environment into paths. The registry is read from the office's own tree (`ROOT`), not from the instance's deliverables tree, so a scratch instance never inherits the live registry.
- `deliverable-ref.js` resolves a qualified ref: the part before the colon names a registered repository, the part after it is a path relative to that repository's root. A repository name that cannot be written in a ref (it carries a slash, a dot or a space) is not a name, so an ordinary path that happens to contain a colon stays an ordinary office-root path.
- Every refusal keeps the reason code `unresolved_deliverable_ref` and the office-root messages are unchanged. An unknown repository, a registered repository whose directory is gone, a path escaping the repository, an absolute path part and a registry that cannot be read are all refused the same way.
- The tick brief now tells the lead how to record such a deliverable, and `docs/sop-virtual-office.md` (§4.2 and the DoD) states the qualified-ref rule beside the office-root rule.
- Checked by `tools/deliverable_ref_check.js`: a qualified ref to an existing file in a registered repository is accepted and stored verbatim; an unknown repository, an unavailable repository, an escaping path, an absolute path, a missing file and an empty path are refused; a colon-bearing path is still an office-root path; and an office-root ref still resolves when the registry cannot be read.

### Finding 3 — The Telegram transport failure was Node's 250 ms address-attempt window against a ~269 ms handshake (fixed)

**Claim:** Node 20 enables Happy Eyeballs by default, and its window is shorter than this host's handshake to Telegram. `net.getDefaultAutoSelectFamily()` is `true` and `net.getDefaultAutoSelectFamilyAttemptTimeout()` is **250 ms**; the IPv4 TCP handshake to `149.154.166.110:443` takes **~269 ms**. The first attempt is therefore aborted at 250 ms, the fallback IPv6 address `2001:67c:4e8:f004::9` has no route on this host, and the connection fails with **ETIMEDOUT**. The mechanism was **not established** when this finding was first written; it is established now, and it is fixed.

**Source:** the probes in section 3 — raw TCP 269 ms; default `fetch` ETIMEDOUT in 308 ms; `attemptTimeout 3000` → 404 in 814 ms; `autoSelectFamily` off → 404 in 822 ms; default again → 404 in 225 ms; the `NODE_DEBUG=net` trace (`setting the attempt timeout to 250 ms` → `connection to 149.154.166.110:443 timed out` → `attempting to connect to 2001:67c:4e8:f004::9:443`); `ip route get 149.154.166.110` (via 10.11.0.1, src 10.11.0.4) and `ip -6 route get 2001:67c:4e8:f004::9` ("Network is unreachable").

**Expected effect:** with the window widened to 3000 ms (`67d1211`) the address that actually works is given time to answer, and the channel delivers. A real send through the fixed module answered `ok: true`, `message_id 326`, in 1251 ms — the first successful owner-channel message of this tick, and the reason the office can tell the owner things again.

**Risk:** the window is a process-wide `net` default, so it applies to every outbound connection the office process makes, not only to Telegram. A host whose first address is blackholed now waits 3 s before the fallback instead of 250 ms. The IPv6 fallback itself is preserved, and the office's own deadlines (15 s per channel call, 40 s on the long poll) still bound every wait.

**Proposal (not applied here):** none needed for the mechanism — it is closed by `67d1211`. The remaining question is environmental, not a code change: this host has no IPv6 route to Telegram, so every Happy Eyeballs fallback is a wasted attempt. Recording the host's egress profile (IPv4-only, ~270 ms handshake) in `docs/agency-decisions.md` would save the next agent from re-deriving it.

## What the office should not do

- **Do not restart `virtual-office.service` while a tick is in flight.** The restart kills the tick's provider-verdict wait (the tick is never recorded as served) and the new process's startup tick prompts the running session, which cuts the turn that is doing the work — this tick lost its first turn to exactly that. Restart between ticks, or accept that the tick in flight ends.
- **Do not let the owner channel throw again.** `client.js` answers with a verdict; a notification failure is a lost message, not a failed tick.
- **Do not narrow the transport window below the handshake.** Node's 250 ms default is shorter than this host's ~269 ms handshake to Telegram; `67d1211` sets 3000 ms. Any change that restores the default brings the failure back, and disabling IPv6 instead would remove the fallback the office needs on a host that has IPv6.
- **Do not re-open the historical refs of the other repositories.** 35 closed deliverables live outside the office root, by the office's own rule; the guard does not judge them again, and none of them is a task in flight.
- **Do not treat the restart as the fix for drift.** The restart clears today's drift; what reports the next one is the `service_drift` line in the tick's state block (Finding 1, closed).
- **Do not ignore a `STALE` service_drift line.** It means the office is running older code than its tree — the exact condition that let a task close on a file that never existed. Restart the service (between ticks), and commit before restarting. A `moved` line is not staleness: only the office root's modules are loaded by the process.
- **Do not record a deliverable from another repository as a bare relative path.** A relative path is read against the office root, so `docs/report.md` written in the LIMS repository would be judged against a file that does not exist there. The owner's answer (`dec_vz6lz`, option b) is the qualified ref: `lims:docs/report.md`, with the repository registered in `config/repositories.json`. An unregistered repository is refused, by design.
- **Do not add a repository to the registry speculatively.** Every entry widens what a deliverable may claim; add one when a task's brief names that repository.
- **Do not weaken the office-root rule to fit the qualified one.** An unqualified ref still means "a file under the office root", and the refusal code stays `unresolved_deliverable_ref`; a qualified ref that cannot be resolved is refused exactly like an office-root ref that cannot be resolved.
- **Do not re-derive the numbers in this record**: the process start time, the commit list and the probe response are the evidence, and they were measured at 00:50–01:20 CST on 2026-11-27.
