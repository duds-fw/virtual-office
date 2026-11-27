# QA verification — budget read failure (proj_21fz05)

Role: QA, Virtual Office. Date: 2026-11-27. Repo: `/home/opencode/virtual-office`.
I ran nothing. The Orchestrator ran the tests and supplied the run output quoted below; the per-script output on file is `/tmp/opencode/checkset.txt`.

The script's own labels (AC1–AC4) are not the project's criteria. The mapping is stated per section.

## ac_1 — daily budget decision on a figure at least the last measured spend, never lower — **met**

Assertions in `tools/budget_read_failure_test.js` (the script's "AC2" block):
- `'the enforced figure is the last measured one, not zero'` (L296): `f.spentToday === TOTAL_SPEND` (3,400)
- `'the enforced figure is marked as a floor'` (L298): `f.spentTodayIsFloor === true`
- `'the office still refuses the tick on the floor'` (L299): `f.allowed === false`
- `'the failure carries the floor it enforces'` (L300): `f.usage.floor.spentToday === TOTAL_SPEND`

Implementation: `server.js:809` — `todaySpend = Math.max(measured, floor ? floor.spentToday : 0)`; the floor is selected at `server.js:807`, built from `lastGoodUsage` at `server.js:1858-1862`, and written only after a good collection at `server.js:1996`; the figure enters the decision at `server.js:837-842` and is served at `server.js:2891-2899`.

Non-vacuity: the assertion reads the enforced figure out of the running office's payload and the `allowed` flag the office itself decided on — neither tautological nor skipped. The pre-fix run the Orchestrator supplied (`git checkout cd95ba6 -- server.js`) reports 8 passed / 17 failed, and two of the quoted failures are these assertions: `spentToday 0, expected 3400` (L296) and `allowed true` (L299). The old code had no floor to take (Finding 14, L366). The script waits out the office's one-minute list cache (L288-290) before the next collection fails, so the failed read is a real later failure and not the first one replayed — the run took 61s, which is that wait.

Reading: the failed read measures nothing, so equality with the last measured 3,400 is the stronger form of "at least"; the pre-fix failure is what proves "never lower".

## ac_2 — each per-role cap decided on the last measured per-role spend, never on zero — **met**

Assertions in `tools/budget_read_failure_test.js` (the script's "AC3" block):
- `'the capped role is read on its last measured spend, not zero'` (L313): `devops.usedTokens === DEVOPS_SPEND` (1,200)
- `'the capped role is over its cap on the floor'` (L316): `devops.exhausted === true`
- `'the capacity answer marks the figures as stale'` (L311): `cj.tokenFiguresStale === true`

Implementation: `server.js:829-836` — each role's enforced spend is `Math.max(measuredByRole[role], floorByRole[role])`; that map enters the decision at `server.js:840`, the per-role floor rides in the failure payload at `server.js:1861`, the last good per-role measurement is written at `server.js:1996`, the capacity plan is built from that role spend at `server.js:2819-2823`, and staleness is served at `server.js:2865`. (`usedTokens` and `exhausted` are assembled inside `capacity.tokenPlan` in `capacity.js`, outside the ranges assigned to me, so I cite the server-side input rather than a line I did not read.)

Non-vacuity: not tautological, not skipped — the role's spend and cap verdict are read from the live capacity payload over HTTP. Pre-fix the same file reports the failure `the capped role is read on its last measured spend, not zero :: no devops_sre role` (L313): the role carried no measured spend. The pre-fix code rebuilt every cap from the empty `usage.todayByRole` (Finding 14, L366).

## ac_3 — the token payload reports the read as failed rather than as a zero spend — **met**

Assertions in `tools/budget_read_failure_test.js` (the script's "AC1" block; two of them repeated in the "AC2" block after a good collection):
- `'the failed read is reported as failed'` (L263, and L294): `f1.ok === false`
- `'the failed read is reported as stale'` (L264, and L295): `f1.stale === true`
- `'the failed read is reported as not read'` (L265): `f1.readOk === false`
- `'the figure is marked as a floor'` (L266): `f1.spentTodayIsFloor === true`
- `'the failure names itself'` (L267): `f1.usage.error === 'session list unavailable'`
- `'the failure carries the floor it enforces'` (L269): `f1.usage.floor` present

Implementation: `server.js:1848-1863` — the failed collection answers `{ok:false, error:'session list unavailable', stale:true, floor:{…}}`; the route copies that into the payload at `server.js:2891-2899` (`ok`, `readOk`, `stale`, `spentTodayIsFloor`, `usage`).

Non-vacuity: not tautological, not skipped — the payload is read from the running office over HTTP. The pre-fix payload carried no `readOk`, no `stale`, no `spentTodayIsFloor` and no floor (Finding 14, L368 records its key set: `allowed, budget, ok, percent, spentToday, usage`), so these assertions were not satisfiable by the old code.

Note: in the script's first scenario nothing was ever measured, so `spentToday` is 0 there — but it is carried as `spentTodayIsFloor:true` with `readOk:false`, not as a measurement; the second scenario, after a good collection, shows the failed read reporting the measured 3,400 rather than zero.

## ac_4 — the check set over tools/ completes with every test reporting PASS, new file included — **not met on the evidence as it stands**

What ran: 41 check scripts (every `*_test.js` and `*_check.js` in `tools/`, plus `agency_check.py`, a status reporter). `tools/budget_read_failure_test.js` is one of them — line 12 of `/tmp/opencode/checkset.txt` — at **25 passed, 0 failed**. The second half of the criterion is met.

The set run: every script PASSED except `service_drift_check.js`, which reported **22 passed, 2 failed**, both failures being "the running office is serving commit 874d0c8 while the tree holds d9f3022" — the serving process was older than the tree because the committed fix had not been deployed yet. That is not a failure of this change, and after the office was restarted (the fix now live in the serving process) the same script reports **24 passed, 0 failed**.

Why not met: the per-script output on file for a run in which `service_drift_check.js` is already green (24/0) still records `queue_check.js` at **exit=1, 4 passed, 3 failed**. No set run on record is therefore fully green, so "every test reporting PASS" is not established. Finding 14 (L378) records `queue_check` at 10/0 in the earlier suite with the change in place, so the change itself does not appear to have caused it — but I hold no run and no failure text that clears it, and the three failing checks are not in the evidence I was given.

What would settle it: a set run after the restart with `queue_check.js` green, or the three failing checks of `queue_check.js` shown to be unrelated to the token-budget change. I could not run it (no shell in this role) and `queue_check.js` was outside my read scope.

Evidence used: the Orchestrator's run output (`node tools/budget_read_failure_test.js` → 25 passed, 0 failed; the same file pre-fix at `cd95ba6` → 8 passed, 17 failed) and `/tmp/opencode/checkset.txt`. I did not run either.
