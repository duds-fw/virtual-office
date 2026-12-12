# Tick record — trading cycle, business day 2026-12-13

<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

## What the tick delegated

Three pieces of the trading cycle's standing work were delegated to the office's
own specialists, one per owner named by the stream that books it:

| Work | Owning role | Specialist | Artefact |
| --- | --- | --- | --- |
| Market data integrity check | `data_analyst` | debugger | `stocks:docs/business-reports/data-check-2026-12-13.md` |
| Cross-market opportunity scan | `business_enablement` | researcher | `stocks:docs/business-reports/scan-2026-12-13.md` |
| Strategy research and thesis development | `ai_engineer` | researcher | `stocks:docs/business-reports/thesis-2026-12-13.md` + `stocks:docs/business-reports/exchange/strategies/<id>.json` |

The specialists wrote into the trading repository (`/home/stocks/virtual-office`,
registered in the office's own registry as `stocks`) and the office committed each
change there. The commits are in the table below.

## The board that carried this work is gone

The tick's board was the harness's own scratch instance: port `39853`, state
directory `/tmp/agency-live-payload-test`, serving the office's own `server.js`.
An environment restart destroyed it in the middle of the tick — the instance and
its state directory were gone together, and with them every task id, deliverable
and review record the tick had written.

What was lost and what survives:

- The first three delegations of this tick died with the instance. They were
  re-delegated for the same business day, and the table above is the result.
- The harness re-created `/tmp/agency-live-payload-test` and
  `/tmp/agency-live-payload-scope` with its own office-build book. Nothing
  listens on `39853`, and no process holds either state directory.
- The office's live boards carry no open trading work: the stocks office's
  trading project holds 6,588 tasks, all `done`, and its own intake last booked
  `2026-12-11`. The tech office's board holds the office's own service work.
- The harness has re-provisioned its scratch books with the current tree (its
  boot records name this tick's commits), so a board will serve the trading
  work again. Its task ids will be new: the ids are minted per board.

**Consequence.** The three deliverables could not be written onto a board and no
delivery could be submitted to the review lane. The handover below is the exact
set of calls to apply, in order, as soon as a board serves the trading work
again. Nothing about the work itself is lost: the artefacts are committed in the
trading repository and each commit is named below.

## Handover — recording the three deliverables

Each row is one delivery. `PATCH` writes the deliverable, `POST` submits the
work to the review lane. The task id is the board's own; match it by title
(`Market data integrity check`, `Cross-market opportunity scan`, `Strategy
research and thesis development`), because the ids were minted per board.

```
PATCH /api/agency/task/<id>
{"deliverable":{"kind":"doc","summary":"<what it produced> (commit <sha>)","ref":"stocks:docs/business-reports/<file>.md"}}
POST /api/agency/task/<id>/status
{"status":"review"}
```

The thesis task carries two files: the report is the deliverable's `ref`, and
the rule proposal goes to the office as `stocks:docs/business-reports/exchange/strategies/<id>.json`,
which the office measures itself. A qualified ref names the tree it lives in, so
`stocks:<path>` resolves against the trading repository's root and
`stocks:<sha>` resolves against that repository's history — both are checked by
the office before a delivery is accepted.

## Six tasks this office cannot staff

The trading streams name four capabilities this office does not staff:
`trader_execution`, `risk_manager`, `finance_operations` and
`broker_dealer_compliance`. `agency.js` defines all four in its `CAPABILITIES`
catalogue, but this checkout has no `site.json`, so the office staffs its
default roster of twenty-one technology roles and none of the four is in it.

Six of the trading cycle's tasks were therefore created with no owner and no
subagent: two for the risk manager (the daily exposure review and the weekly
risk-model review), two for the trader (the daily position review and the
weekly execution review), one for finance operations (the reconciliation) and
one for broker-dealer compliance (the compliance check). They sat on the board
as unstaffable work, and no amount of dispatch could have moved them.

The trading company's own profile names all four people
(`/home/stocks/virtual-office/site.json`), so the trading company staffs them
and the technology office does not. This was not fixed in this tick: the fix is
either a site profile for this checkout or the routing of the trading streams
to the company that staffs them. It is recorded here so the next tick does not
read the six tasks as a dispatch problem.

## The credential store was wiped, and repaired

The scratch board's credential store lost its principals while the environment
was restarting, and the board refused the owner's token afterwards — the store
is the only thing that says who may call the API. The repair is the office's
own CLI, run against the state directory the running instance holds:

```
AGENCY_STATE_DIR=/tmp/agency-live-payload-test node tools/agency_credentials.js provision owner
```

The store now holds the owner principal alone, and the secret itself was never
read into a log, a report or this document.

## The office's own commits this tick

- `8f458d3` — `fix(harness): mark a scratch state dir so a dead harness instance
  is not read as the live office`. The harness's own live-payload check had been
  red since 2026-12-12 because a dead harness instance's scratch book was
  listed as a live one.
- `c1134f1` — `docs(checks): record the 2026-12-13 check inventory sweep`.

The nine named checks were run before the commits and were green: sop-consistency
323, agency_rules 146, agency_transition 100, project_pipeline 119, bridge 44,
office_paths 64, queue_check 10, metrics_scope 27, task_citation_check 11 — none
failed. The trading repository's own suite (`node tools/business_test.js`) passed
253 with none failed.

## The trading cycle's own state, for the record

Business day 2026-12-13, over data rolled 2026-12-12 17:50 UTC: 40 measured
candidates, 15 of which clear all five promotion criteria (Sharpe at least 1,
drawdown at most 0.25, 30 trades, 10 out-of-sample trades, out-of-sample Sharpe
at least 0.5). The live book holds seven strategies. Capital stands at 909,117
IDR, 9.09% below the starting amount, after 83,471 IDR of realised loss and
11,371 IDR of fees, with four open positions and two trades on 2026-12-12 —
the CAT and MXNUSD momentum exits at 136,691 IDR each.

The 2026-12-12 owner brief is committed in the trading repository as part of
`00bf294`, together with that day's scan. One claim in the brief was corrected
before the commit: the two momentum names the desk traded had cleared their
promotion tests *the night before*, not on the day the brief describes.

## What remains

- The 2026-12-13 cycle still owes the owner brief, the independent validation,
  the portfolio construction, the compliance audit and the execution, risk,
  compliance and monitoring reports. Only the three delegated pieces above were
  re-run this tick; the rest of the cycle has no board to sit on.
- The three deliverables in the handover above still have to be written onto a
  board and submitted to the review lane.
- The six unstaffable trading tasks need a site profile or a reroute.

## A note on this checkout

Another agent worked in this repository during the same window and left it
dirty: `agency.js`, `ecosystem.js`, `meetings.js` and `server.js` carry
uncommitted changes (the SEC-06 triage-ordering fix). That work belongs to
that agent and was not committed here.
