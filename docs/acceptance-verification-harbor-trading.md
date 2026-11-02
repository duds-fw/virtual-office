# Acceptance verification — Harbor Trading (proj_nk9lmc)

Verifier role: `quality_assurance` (phase Review).
Subject: the six acceptance criteria on Foundry project `proj_nk9lmc`
("Harbor Trading: repair the shared office runtime"), mirrored on Harbor
project `proj_5ula3p`.

Each criterion below was checked by running or reading the named artifact in
this repository (or, for `ac_3`, in the Harbor repository at
`/home/stocks/virtual-office`). Every command was run against the live
service state; no fixture state was used.

## ac_1 — hourly tick cap is verified by `tools/autonomy_budget_test.js`

```
$ node tools/autonomy_budget_test.js
  PASS  (b) every role with recorded spend over budget -> refused
  PASS  (c) no role with recorded spend -> allowed
  PASS  a single exhausted role does not freeze the office
60 passed, 0 failed
$ echo $?
0
```

## ac_2 — `tools/vocabulary_test.js` leaves the live board unchanged

```
$ md5sum state/agency.json
050a7942a82b7582776109633565f419  state/agency.json
$ node tools/vocabulary_test.js
  PASS  the console renders a pill from the tone, not from a status map
  SKIP  the browser proof :: no chromium or no office server
26 passed, 0 failed, 2 skipped
$ md5sum state/agency.json
050a7942a82b7582776109633565f419  state/agency.json
```

The checksum is identical before and after the run: the harness no longer
leaks fixture projects or tasks into the live board.

## ac_3 — a Harbor sender calls `interoffice.js` send with `from: harbor`, `to: foundry`

Harbor repository, `/home/stocks/virtual-office/harbor-outbox.js`
(commit `a738ce5cae27aa0f57da4e3048e0168249d0d59c`):

```
 73:  const envelope = io.send({
 74:    from: 'harbor',
 75:    to: 'foundry',
116:  const uatt = io.send({
117:    from: 'harbor',
118:    to: 'foundry',
135:  const reply = io.send({
136:    from: 'harbor',
137:    to: 'foundry',
```

The proposal, the UAT result and the acceptance reply all leave Harbor
through `io.send` with the required direction.

## ac_4 — `foundry-inbox.js` creates the project with `client: harbor`

`/home/opencode/virtual-office/foundry-inbox.js`:

```
 90:    client: 'harbor',
```

The project body posted to `POST /api/agency/project` sets the client to
`harbor`, and the handoff to `{ to: 'harbor', partnerProjectId: … }`.

## ac_5 — the same run creates a `Planning` task on that project

`/home/opencode/virtual-office/foundry-inbox.js`, `createFoundryTask()`:

```
142:    projectId: projectId,
143:    phase: "Planning",
144:    role: "product_owner_product_manager",
```

The task is created against the id returned by the project creation call, so
the task's `projectId` is that project and its phase is `Planning`.

## ac_6 — `tools/interoffice_test.js` verifies a signed harbor → foundry proposal

```
$ node tools/interoffice_test.js
interoffice tests pass
$ echo $?
0
```

## Bridge regression (supporting evidence)

The route-shadowing defect that destroyed these verdicts is covered by
regression assertions in `tools/bridge_test.js` in both repositories
(43 checks each, green). Re-introducing the shadowing handler makes the new
assertions fail (3 failures per suite), so the regression is pinned.

## Result

All six criteria are met. The verdicts on `proj_nk9lmc` are recorded against
the QA verification task recorded on this project.
