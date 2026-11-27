# Standing compliance patrol — 2026-11-27 08:22 (office clock, Asia/Jakarta)

Lane: Compliance · Owner: broker_dealer_compliance
Written by the orchestrator. Source: `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795742530177 = 2026-11-27T01:22:10.177Z = 08:22:10 WIB), limits from
`business-config.js` (`RISK`). Nothing was traded, configured or written to state.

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
days old. The desk skipped all five standing rules at the 01:22:10Z cycle.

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
reconstructed after the fact — the retained window now runs 2026-11-26T00:12:09.583Z →
2026-11-27T01:22:09.839Z. **This is an auditability gap, not a proven breach**: no order has
been shown to have opened risk without a rule behind it.

## Limits, as validated

max order 15.0135% of the 20% cap; max position 15.0135% of the 20% cap; max gross 74.9592%
of 100%; max leverage 74.9592% (identical to gross, because the engine measures both from
postGross/NAV, so the 2.0x leverage line can never fire); max 5 positions of 6; max 3 trades
of 20; drawdown 6.687% of 25%; today's loss 0.0000% of 5%; kill switch off.

## Corrections carried in this cycle

Two earlier drafts written by the concurrent office process were deleted and their claims
corrected here:

- **`standing-compliance-2026-11-27-1400.md` (deleted).** It listed
  `XOM-trend-fast10-slow30` as **promoted** and recommended keeping it promoted. The
  registry says `research`: the rule was promoted 2026-11-26T03:42:09.705Z and **demoted
  2026-11-26T03:53:01.064Z** for an out-of-sample sharpe of 0.31 against a 0.5 floor. The
  same draft presented the four orphan exits as a data-integrity breach and proposed
  flagging them as non-compliant; they are verified risk-reducing closes. The draft also
  listed the four orphan orders' strategies as "not promoted at the time of order", which is
  a statement about the label, not about the book.
- **`standing-compliance-2026-11-27-1200.md` (deleted).** It read a stale snapshot
  (`generatedAt` 1795740130001 = 2026-11-26T22:42:10.001Z, 21 orders) and stated "Latest
  order `createdAt` is 1795740130001 — no new order in the current re-stamp cycle". That
  value is the **snapshot's** `generatedAt`, not an order timestamp; the newest order is
  `ord_mwu2xtwj001` of 2026-11-24T02:32:47.779Z. It also reported 15 of 16 risk-opening
  orders without promotion proof against the current 28-order book, where the figure is 16
  of 17.

No order placed, no limit changed, no strategy promoted or demoted.
