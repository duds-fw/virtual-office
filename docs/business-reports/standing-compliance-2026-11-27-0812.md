# Standing compliance patrol — 2026-11-27 08:12 (office clock, Asia/Jakarta)

Lane: Compliance · Task: `task_1fjjau` · Owner: broker_dealer_compliance
Written by the orchestrator. **This file replaces the concurrent controller's draft
`standing-compliance-2026-11-27-1500.md` (written 2026-11-27T01:13:21Z), which has been
deleted**, for the same two reasons as the 08:03 patrol: the filename carried a minute
(15:00) that is no clock in this office, and one of its statements was wrong.

**Sources, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795741930128 = 2026-11-27T01:12:10.128Z), `/home/stocks/state/strategies.json` and
`/home/stocks/state/business-candidates.json`. Nothing was traded, configured or written to
state.
**Baseline:** `standing-compliance-2026-11-27-0803.md` (this cycle's earlier patrol).

## Correction to the controller's draft of 01:13:21Z

**The draft states: "Latest order `createdAt` is 1795741929876 — no new order in the current
re-stamp cycle."** The conclusion is right and the timestamp is wrong: **1795741929876 is
`strategies[n].validation.at`** — the stamp the desk wrote when it re-validated the rules —
and it appears on five of the seventeen strategy records. **The newest order is still
`ord_mwu2xtwj001`, created 2026-11-24T02:32:47.779Z, 2.9 days old.** No order was placed
in this cycle and none was placed in any cycle since 2026-11-24.

## The verified picture: no violation

**1. No limit violation in the office's history.** All 28 orders carry a risk approval and
every approval sat inside every hard limit: maximum order notional 15.0135% of the 20% cap,
maximum post-trade position 15.0135% of the 20% cap, maximum post-trade gross exposure
74.9592% of the 100% cap, maximum post-trade leverage 74.9592% (identical to gross, because
the two are measured from the same number — see `risk-2026-11-27.md`), maximum 5 open
positions of 6, maximum 3 trades in a day of 20, largest order 152,374.02 IDR against the
186,625.97 IDR cap, smallest order 5,070.14 IDR against the 5,000 IDR floor. The kill switch
is off, `refusals` is empty and `refusalCount` 0 — **the office's risk engine has never
refused an order**, so the refusal path is untested in production.

**2. The four "orphan exit" orders are risk-reducing closes, not violations.**
`ord_mwe95qen001` (NVDA sell), `ord_mwe95qfj003` (GLD buy), `ord_mwk6t684001` (XOM sell)
and `ord_mwq1q9c9009` (IWM sell) each carry the reason `orphan exit: strategy "…" is not
promoted`, and each has `postPositionPctOfNav` of **0** with `reduceOnly` set: they flattened
positions opened earlier under rules that were promoted at the time. The office's rule is
that no order *opens risk* without a promoted strategy behind it; these four did not open
risk, and the risk engine is required to accept a risk-reducing order.

**3. The auditability gap is where the numbers put it.** Two of 28 orders carry typed
promotion evidence (`riskApproval.backingStrategy` with `id`, `promotedAt`, `promotedBy`:
`ord_mwu2xtwj001` and `ord_mwn41qbt001`). Of the **17 risk-opening** orders, **one** carries
it; the other 16 name their rule in free text only, because the typed fields arrived on
2026-11-19 and the registry rewrites `promotedAt` on every re-promotion. The retained
history covers 500 entries, 2026-11-25T23:42:09.557Z → 2026-11-27T01:12:09.791Z. **An
auditability gap, not a proven breach.**

## One thing worth naming in the registry

**Six records carry `validation.result: "pass"` alongside a nested `validation.refused` that
names the failures**, all stamped at this cycle's 01:12:09Z: `XLE-trend-fast10-slow20`
(out-of-sample sharpe −1.14 below 0.5), `XOM-trend-fast10-slow30` (0.31),
`XOM-trend-fast15-slow20` (−0.36), `XOM-trend-fast10-slow40` (0.02 and 24 trades),
`JPM-mean_reversion-entry1-5-period10` (sharpe 0.55) and
`CL-mean_reversion-entry1-period10` (9 out-of-sample trades).

**The two fields are not in conflict, and the office's own code says why.** `promote()` in
`strategy.js:222` requires `validation.result === 'pass'` as the *independent validation*
sign-off on a measurement, while the promotion criteria are checked separately by
`evaluateCriteria(s.metrics)`. So `result: "pass"` means "the measurement was independently
validated" and `refused` means "the strategy did not clear the promotion criteria".

**The risk is the reading, not the logic.** A reader who takes `result: "pass"` as "the
strategy passed" would believe six rules are promotable when they are not. All six are
`research`, none was promoted, and nothing unsafe followed — but the naming invites exactly
that misreading, and the controller's draft fell into it before this patrol corrected it.
**Nothing was changed**: the field names and the promotion code are the office's design,
and renaming them is a change to the registry's public surface, not a patrol's business.

## One-line report

**No violation: all 28 orders carried complete approvals inside every limit, the four
"orphan exit" orders are verified risk-reducing closes (post-position 0, `reduceOnly`) and
not unbacked entries, the real gap is that 16 of 17 risk-opening orders carry only
free-text promotion evidence, and the newest order remains 2.9 days old — the 01:13Z
controller draft misread a strategy-validation stamp as an order timestamp and is replaced
by this report. No order was placed, no limit changed, no strategy promoted or demoted.**

---

*Standing compliance patrol by the orchestrator, correcting the concurrent controller's draft
of 2026-11-27T01:13:21Z. No file other than this report was written; no order was placed;
no limit was changed; no strategy status was altered.*
