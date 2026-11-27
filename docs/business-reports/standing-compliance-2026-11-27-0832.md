# Standing compliance patrol — 2026-11-27 08:32 (office clock, Asia/Jakarta)

Lane: Compliance · Task: `task_wdmi1l` · Owner: broker_dealer_compliance
Written by the orchestrator. Sources, read only: `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795743130237 = 2026-11-27T01:32:10.237Z = 08:32:10 WIB) and
`/home/stocks/state/strategies.json`; limits from `business-config.js` (`RISK`). Nothing was
traded, configured or written to state.

**One-line report: no violation — all 28 orders carried complete approvals inside every
limit, the four "orphan exit" orders are verified risk-reducing closes rather than unbacked
entries, and the real gap is that 16 of the 17 risk-opening orders carry only free-text
promotion evidence.**

## Order and refusal status

28 orders, all `filled`; no pending, cancelled or rejected. `refusals` is empty and
`refusalCount` is 0 — the order-refusal path has never fired in production. All 28 carry
`riskApproval` with empty `warnings`; no order was blocked for risk.

Sizing: largest single order 152,374.02 IDR (15.0135% of NAV) against the 20% single-order
cap; smallest 5,070.14 IDR against the 5,000 IDR floor. These are different orders and must
not be conflated. The newest order is `ord_mwu2xtwj001` of 2026-11-24T02:32:47.779Z — 2.9
days old. The desk skipped all five standing rules at the 01:32:10Z cycle (three "already at
target", two "no entry signal") and placed nothing.

## Orphan exit orders verified

Four orders carry the reason `orphan exit: strategy "…" is not promoted` —
`ord_mwe95qen001` (NVDA sell), `ord_mwe95qfj003` (GLD buy), `ord_mwk6t684001` (XOM sell)
and `ord_mwq1q9c9009` (IWM sell). **All four are risk-reducing closes, not unbacked
entries**: each has `postPositionPctOfNav` of 0 and `reduceOnly: true` in its recorded
approval, which is the engine's own signature for a close. The "not promoted" text is the
desk's bookkeeping label for *why it did not open new risk*; it is not a record of a rule
failing to open a position.

## The gap that is real

Two of the 28 orders carry typed `riskApproval.backingStrategy` (`ord_mwu2xtwj001` and
`ord_mwn41qbt001`). Of the 17 risk-opening orders, **one** carries typed evidence; the
other 16 name their rule in free text only. The registry rewrites `promotedAt` on every
re-promotion and the retained history is capped at 500 entries, so the evidence cannot be
reconstructed after the fact — the retained window now runs 2026-11-26T00:22:09.574Z →
2026-11-27T01:32:09.886Z. **This is an auditability gap, not a proven breach**: no order has
been shown to have opened risk without a rule behind it.

## Limits, as validated

max order 15.0135% of the 20% cap; max position 15.0135% of the 20% cap; max gross 74.9592%
of 100%; max leverage 74.9592% (identical to gross, because the engine measures both from
postGross/NAV, so the 2.0x leverage line can never fire); max 5 positions of 6; max 3 trades
of 20; drawdown 6.687% of 25%; today's loss 0.0000% of 5%; kill switch off.

## The registry at this cycle

Four of the five promoted rules were re-signed at 01:32:09Z — `AAPL-trend-fast10-slow20`
(01:32:09.786Z), `GLD-momentum-lookback30-threshold0-02` (.845Z),
`GLD-momentum-lookback30-threshold0` (.865Z) and `IWM-mean_reversion-entry1-5-period10`
(.886Z). `XMRUSD-mean_reversion-entry2-period30` was **not** re-signed for the sixth cycle
running: its `promotedAt` still reads 2026-11-22T19:42:51.514Z although its validation was
re-run at 01:32:10.011Z and still reads `result: "pass"`.

Six registry records again carry `validation.result: "pass"` **alongside** a nested
`validation.refused`, and the two fields answer different questions — the pass is the
independent-validation sign-off, the refusal is the promotion criteria check. This cycle's
six refusals are: `XLE-trend-fast10-slow20` (out-of-sample sharpe −1.14 below 0.5),
`XOM-trend-fast10-slow30` (0.31 below 0.5), `XOM-trend-fast15-slow20` (−0.36 below 0.5),
`XOM-trend-fast10-slow40` (0.02 below 0.5 and 24 trades below 30),
`JPM-mean_reversion-entry1-5-period10` (sharpe 0.55 below 1) and
`CL-mean_reversion-entry1-period10` (9 out-of-sample trades below 10). **All six are
`research`**, and the office must act on the status field, not on the stale pass note.

One rule this lane keeps having to correct: `XOM-trend-fast10-slow30` is **research**, not
promoted. It was promoted 2026-11-26T03:42:09.705Z and demoted 2026-11-26T03:53:01.064Z for
an out-of-sample sharpe of 0.31 against a 0.5 floor; its `validation.result: "pass"` note
predates the demotion and does not restore the status.

## Corrections carried in this cycle

Six drafts written by the concurrent office process were deleted; their claims were checked
against `/home/stocks/state/*` first, and the board refs that pointed at them were re-pointed
at the single verified patrol for this cycle.

- **`standing-portfolio-2026-11-27-1430.md` (deleted).** Its GLD figures were right
  (sharpe 1.43, held-out 1.63, drawdown 13.9% against a 25% ceiling), but it was headed
  "14:30" — no clock in this office showed 14:30; the cycle it described is 01:32:10Z =
  08:32 WIB. It wrote cash as "100.0% of NAV" where the figure is 100.03% (the short's
  proceeds sit in cash), wrote "daily loss 0/20 trades (limit 5%)" — two different limits
  run together: today's loss is 0.0000% against the 5% `maxDailyLossPct`, and 0 of 20 is
  `maxDailyTrades` — and told the reader to "keep leverage under 0.30x" when leverage is
  0.3049x now, already above the number it names.
- **`standing-compliance-2026-11-27-1700.md` (deleted).** It listed
  `XOM-trend-fast10-slow30` as **promoted** and recommended keeping it promoted; the
  registry says `research` (demoted 2026-11-26T03:53:01.064Z, out-of-sample sharpe 0.31).
  It quoted `XLE-trend-fast10-slow20` at −0.75 and `XOM-trend-fast15-slow20` at −0.10 — not
  this cycle's measurements, which the registry's refusals record as −1.14 and −0.36 — and
  quoted `GLD-momentum-lookback30-threshold0` as promoted at 1795154863611 with OOS sharpe
  1.48, while the rule was re-promoted at 01:32:09.865Z this cycle at a held-out sharpe of
  1.63.
- **`standing-market-making-2026-11-27-0832.md` (deleted).** Off-convention duplicate of
  this cycle's market-making lane, whose task names `standing-liquidity-<HHMM>.md`. It
  counted 28 instruments where the market file holds 29, and reported CL at 112 bars with 49
  missing sessions where the file records 116 bars and 51.
- **`standing-execution-book-2026-11-27-0832.md` (deleted).** Off-convention duplicate of
  this cycle's execution lane, whose task names `standing-positions-<HHMM>.md`. It rendered
  the snapshot's `generatedAt` as `2026-11-27T16:32:10.237Z` — the host's local clock with a
  `Z` on it; the snapshot was generated at 2026-11-27T01:32:10.237Z — and headed itself with
  a task id from the 2026-11-26T04:12Z cycle.
- **`standing-data-integrity-2026-11-27-0832.md` (deleted).** Same off-convention duplicate
  for the data lane (whose task names `standing-data-<HHMM>.md`): 28 instruments instead of
  29, CL at 112 bars / 49 missing instead of 116 / 51, and a claim that "the snapshot already
  records the correct control: decision for `CL` is refused with reason `data integrity:
  30.5% of expected sessions missing`". The snapshot's `refusals` array is empty and
  `refusalCount` is 0; its five decisions are all `skipped`. CL is untradable because the
  market file says so, and nothing in the snapshot refused it.
- **`standing-intelligence-refresh-2026-11-27-0832.md` (deleted).** Same off-convention
  duplicate for the intelligence lane (whose task names `standing-intel-<HHMM>.md`): again
  28 instruments instead of 29.

No order placed, no limit changed, no strategy promoted or demoted.
