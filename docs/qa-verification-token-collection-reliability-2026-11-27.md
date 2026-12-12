<!-- office:board-history-record -->
# QA verification — token collection reliability (proj_1e1kbj)

Role: QA, Virtual Office. Date: 2026-11-27. Repo: `/home/opencode/virtual-office`. Delivery under test: commit `db77d75` ("fix(tokens): count the session-list collections that fail"), task `task_7im8v2`, finding record `docs/token-collection-reliability-2026-11-27.md`.
I ran nothing. The Orchestrator ran the commands and supplied the output quoted below; the per-script output on file is `/tmp/opencode/checkset.txt`.

The script's own labels are not the project's criteria. The script labels the group that answers project `ac_2` as "AC2", the group that answers `ac_3` as "AC4", and so on; the mapping is stated in each section below. The script's own "AC1" (a cache hit is not a collection) is not one of the six project criteria — it is contract item 1 of the finding record (`docs/token-collection-reliability-2026-11-27.md:34-35`) and is carried below as supporting evidence.

## ac_1 — With the session list unavailable, the office's token answer reports at least one failed collection for the day it names. — **met**

Assertions in `tools/token_collection_count_test.js`, script group "AC2" (L275-298), against the failing office whose session list never answers:
- `'the failed read is reported as failed and counts the failed collection'` (L288-290): `r.status === 200 && j.ok === false && j.stale === true && Number(c.failures) >= 1`.
- `'the answer carries the day's collection counters'` (L291-293): `c.day` is a string and attempts/failures are finite numbers.
- `'a real collection is counted as an attempt'` (L294-295): `Number(c.attempts) >= 1`.
- `"the count names the day it belongs to"` (L296-297): `c.day === localDate()`.
- supporting (script group "AC1", L318-321): `'a cache hit is not counted as a collection'` — `c2.attempts === c1.attempts` while the stub's own CLI-call log shows no second call (`calls2 === calls1`).

Implementation: `server.js:2965-2981` — the route publishes `collections: tb.collections` (L2979) beside the figures it already published; `server.js:907-921` — `checkTokenBudget` returns `collections: { ...collectionCounters() }` (L919); `server.js:612-619` — `collectionCounters()` names the day (L613) and replaces a counter set that belongs to another day (L615-617); `server.js:629-639` — `recordCollection(ok, error)` counts the attempt (L631) and, on failure, the failure, the reason and the time (L632-636). The counting point is `server.js:1874-1883`: a collection that came back empty is a failure (L1882, `recordCollection(false, …)`); a cache hit returns before that point (L1851-1855), so a cache hit is not a collection.

Non-vacuity: the assertion reads the office's own HTTP answer from an isolated office (own state dir, port, credential, stub CLI — L188-219) and cross-checks it against the stub's own log of CLI calls, so the figure is read two ways and cannot be produced by the harness. With the pre-fix `server.js` restored (`git checkout d300d96 -- server.js`) the file reports `0 passed, 12 failed` — every assertion in this group fails without the change.

Limit: `attempts` counts collection episodes, not CLI invocations — `fetchSessions` retries three limits × two attempts (`server.js:1858-1871`), so one failed collection can make up to six CLI calls while the counter moves by one. The criterion's "at least one" is met by a single counted failure.

## ac_2 — With the session list present, the office's token answer reports a failed-collection count of zero for the day it names. — **met**

Assertions in `tools/token_collection_count_test.js`, script group "AC3" (L323-330), against the healthy office whose stub always answers:
- `'the healthy read counts the collection it made'` (L325-326): `Number(c1.attempts) >= 1`.
- `'the healthy read reports zero failed collections for the day it names'` (L327-329): `c1.day === localDate() && Number(c1.failures) === 0` — the criterion's own claim, both halves in one comparison.

Implementation: `server.js:1874-1876` — a collection that produced a list takes `recordCollection(true)`, which increments `attempts` and leaves `failures` at zero (`server.js:631-636`); the day comes from `collectionCounters()` (`server.js:613`); the route publishes it (`server.js:2979`).

Non-vacuity: not tautological — the zero is read out of the office's own answer and is a *measured* zero, because the same answer carries `attempts >= 1` (L325-326): the office collected and the collection succeeded. Pre-fix, the payload carried no `collections` key at all (the "Before" measurement, `docs/token-collection-reliability-2026-11-27.md:22-25`), so the comparison had nothing to read; the pre-fix run bears this out at `0 passed, 12 failed`.

Limit: the healthy stub answers with a fixed two-session list; the criterion is proved for a session list that answers, not for one that answers partially. A host with no sessions at all would read as *failing* collections, because the office's definition of a failed collection is "no usable list" (`server.js:1872-1873`, `docs/token-collection-reliability-2026-11-27.md:123-129`).

## ac_3 — After the office is restarted, the day's failed-collection count is the count the office had reached before the restart. — **met**

Assertions in `tools/token_collection_count_test.js`, script group "AC4" (L332-356):
- `'the failed-collection count survives a restart'` (L348-350): the count read from disk before the restart (`reached`, L335-336) is at least 1 and the count the restarted office answers is at least that (`Number(c.failures) >= reached`).
- `"the count is kept in the office's own usage record"` (L353-355): the record on disk after the restart still holds `failures >= reached` and `day === localDate()`.

Implementation: `recordCollection` calls `saveUsage()` (`server.js:637`), which writes `USAGE_FILE` (`server.js:602`, path at L75); `loadState()` reads that file back at startup (`server.js:568`, read at L572), migrates it (`server.js:581`; `migrateAutonomyUsage` keeps the counters, L671-673) and rolls the day (L583; `resetUsageIfNewDay`, L545, counters reset at L562). The answer after the restart comes back through `server.js:919` and `server.js:2979`.

Non-vacuity: the assertion reads the running server's HTTP answer after a real process restart (L337-338 stop and start the office on the same state dir), so the count can only be there if it came back off disk; it is not a value the harness wrote and read.

Limit: the check proves the count *survives* the restart as a lower bound (`>=`), not that it is numerically identical afterwards — the restarted office collects again against the still-failing stub, so the count legitimately grows. "Is the count the office had reached" is true in the sense the finding record's contract item 3 means (`docs/token-collection-reliability-2026-11-27.md:39`); an exact-equality reading would be wrong behaviour for a counter that keeps counting. The restart is also within one local day, so the day-roll is not exercised here.

## ac_4 — A collection count recorded on a day other than the day asked for is not reported as that day's count. — **met**

Assertions in `tools/token_collection_count_test.js`, script group "AC5" (L358-385):
- `'a count recorded on another day is not reported as the count of the day asked for'` (L382-384): the record is written with yesterday's counters — `collections: { day: yesterday, attempts: 9, failures: 7, … }` (L373) — and the answer must be `c.day === localDate() && c.day !== yesterday && Number(c.failures) === 0`.

Implementation: `server.js:612-619` — the counters carry the day they belong to and are replaced outright when that day is not today (L615-617). In the check the office's own day-roll does *not* fire (the written record carries today's `date`, L364), so the replacement comes from `collectionCounters()` alone: the day-scoped rule is enforced independently of the midnight reset.

Non-vacuity: the record is written by the harness with yesterday's figures and the answer must show neither of them; pre-fix there was no `collections` field to carry them, and the pre-fix run fails all 12 assertions.

Limit: one direction only — recorded yesterday, asked for today; the API always asks for today, so the reverse does not exist in the product. The boundary is proved by the day's arguments the check names, not by an observed midnight: the office has no clock seam (`docs/token-collection-reliability-2026-11-27.md:131-132`).

## ac_5 — The office's tick prompt names the day's collection attempts and failed collections in the token lines it gives the owner. — **met**

Assertions in `tools/token_collection_count_test.js`, script group "AC6" (L387-398):
- `"the tick prompt names the day's attempts and failed collections"` (L392-394): the line read from the office's own module in a child process (L249-261, L389-391) is exactly `token_collections = 42 attempted, 1 failed (day 2026-11-27)`.
- `'the tick prompt carries the collections line'` (L396-398): `server.js`'s source contains `tokenCollectionFigure(tb.collections)`.

Implementation: `server.js:854-860` — `tokenCollectionFigure(collections)` renders `token_collections = ${attempts} attempted, ${failures} failed (day ${day})`, defaulting the day to today (L858); `server.js:1276` puts that line into the tick prompt's token block, between `token_budget_spent_today` (L1275) and `token_budget_total` (L1277); the function is exported at L3834 so the check calls the office's own module, not a copy. The owner-facing report carries the same count: `tools/token_report.py:101-106` prints the day's attempts, failures and day, and prints `NOT REPORTED by the office` when the payload carries no count.

Non-vacuity: the first assertion compares a rendered string against an expected string — it fails on any change of format, wording or day field; the second fails if the prompt stops calling the figure. Pre-fix, `tokenCollectionFigure` did not exist, so the helper's call was undefined and the assertion failed.

Limit: the second assertion is a source-text check on `server.js`, not an executed prompt; the executed prompt is the live evidence (below). And the report's fallback is per *payload*, not per field: a payload carrying `collections: {}` would print "0 attempted 0 failed (day unknown)" — a false zero — while the route always publishes a complete object (L2979), so it does not bite today.

## ac_6 — The office's test set over tools/ still passes after the change. — **met**

The check set on file (`/tmp/opencode/checkset.txt`): 44 scripts, 43 exited 0, 1702 counted assertions passed. The one non-zero exit was `tools/service_drift_check.js`, and its verdict named the cause — `STALE (serving 2caef5b, tree d300d96; serving code changed: server.js)` — i.e. the office was still serving the pre-restart tree, not a defect of the change. After the restart onto `db77d75` the same file reports `24 passed, 0 failed`, and the live tick prompt reports `service_drift = clean (serving db77d75, tree db77d75)`. The new check is in the set: `tools/token_collection_count_test.js` → `12 passed, 0 failed`.

Non-vacuity: the set was run against the change, and the one failure was about the running service's freshness, not about any assertion; it turned green on the same script once the service was restarted onto the commit under test.

Limit: the set was captured while the office served the pre-restart tree, so at capture time the set was not wholly green — 43 of 44, for that reason alone. `tools/sop-consistency-check.js` is outside the set and was run separately: `307 passed, 0 failed`; the house verification for the day-boundary delivery records that it carries the guard "no harness under tools/ reports a skipped check" (`docs/qa-verification-role-spend-day-boundary-2026-11-27.md:50`), so the new harness is swept by it too.

## Evidence

The evidence is the Orchestrator's run output: the new check on `db77d75` (`12 passed, 0 failed`), the same file against the pre-fix `server.js` (`0 passed, 12 failed` — the non-vacuity measurement; only `server.js` was reverted, so the run isolates the office change against the already-fixed harness), `tools/test_state_test.js` (`10 passed, 0 failed`), the check set over `tools/` (`/tmp/opencode/checkset.txt`), the SOP checker (`307 passed, 0 failed`), the live `GET /api/agency/tokens` after the restart, and the live tick prompt. The live answer carries `collections` → `{"day":"2026-11-27","attempts":1,"failures":0,"lastError":null,"lastFailureAt":0}`, and the live tick prompt carries `token_collections = 2 attempted, 0 failed (day 2026-11-27)`.

- What the evidence does not prove, and what I do not claim: the day boundary is proved by the code and by the day's arguments the check names, not by an observed midnight — the office has no clock seam.
- A host with no sessions at all reads as failing collections: the office's definition of a failed collection is "no usable list" (`server.js:1872-1873`), so an empty host is indistinguishable from a broken CLI by the counter alone.
- The check cannot distinguish "the CLI failed" from "there was nothing to list" except through the retained reason: `lastError` keeps a CLI error, while an empty list leaves `session list unavailable` (`server.js:1882`, `server.js:634`).
- The live figures are two different moments: the API answer read `attempts: 1` and the tick prompt read `2 attempted`, because the office collects between reads. They are not expected to agree.
- The live count cannot be compared with a pre-fix figure — the field did not exist before the change, so the live figure after the restart is the first one the office ever held (`docs/token-collection-reliability-2026-11-27.md:133-134`).
- The second defect the check found was in the harness, not the office: `tools/test-state.js` kept one set of "the directories this process owns" for two ideas — `claimedDirs` (L89) and `explicitClaims` (L104), with only the latter overriding the harness's default (L327-329), and `useStateDir()` adding to both (L431-432). The check's own isolation depends on that split; `tools/test_state_test.js` → `10 passed, 0 failed` covers it.
- I read the implementation in `server.js`, `tools/test-state.js` and `tools/token_report.py` and cited the lines that make each assertion true; I ran no command and quote none beyond what the Orchestrator supplied.

Verdict: 6 of 6 criteria met. The delivery may be accepted.
