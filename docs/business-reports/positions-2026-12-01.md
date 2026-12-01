# Positions review — business day 2026-12-01

Desk book review for 2026-12-01. Simulated trading only: live trading OFF, real capital OFF.
Sources (the only two read): `/home/stocks/state/business-snapshot.json` (account, positions,
orders) and `/home/stocks/state/strategies.json` (promotion status only).
Snapshot `generatedAt` 1796144164914 = 2026-12-01T16:56:04Z; dates below are derived from it.
Every money figure below is copied from the snapshot. Two figures are marked **derived** and
their arithmetic is shown.

## Book at a glance

| # | Symbol | Side | Units | Market value (IDR) | % NAV | Unrealised (IDR) |
|---|--------|------|-------|--------------------|-------|------------------|
| 1 | AAPL | long (buy) | 0.02179094 | 141,898.90 | 15.13% | +1,051.52 |
| 2 | GLD | short (sell) | 0.02370978 | 144,864.34 | 15.44% | +52.03 |

% NAV derived: value / 938,075.02 NAV. 141,898.90/938,075.02 = 15.13%; 144,864.34/938,075.02
= 15.44%; sum 30.57% = the reported `leverage` 0.3057.

NAV 938,075.02 · cash 941,040.46 · gross 286,763.23 · net −2,965.44 · realised P&L −55,532.76 ·
fees 7,495.77 · drawdown 6.19% · open positions 2 · trades today 0 · killSwitch false
(snapshot lines 8-18, 1277-1292).

The book reads flat (net −2,965.44, −0.32% of NAV) only because the two 15% legs sit on
opposite sides; gross is 30.57% of NAV and both legs are fully exposed. All snapshot limits
hold: largest position 15.44% vs `maxPositionPct` 0.20, gross 30.57% vs 1.00, drawdown 6.19%
vs 0.25, 2 positions vs 6.

---

## Position 1 — AAPL, long

- **Symbol / side / size:** AAPL (equities), buy, 0.02179094 units (snapshot lines 21-24).
- **Entry price:** not recorded in the position record. The opening fill `ord_mwd8hwod005`
  was at 6,463,575.25 IDR (line 426); (6,511,830 − 6,463,575.25) × 0.02179094 = 1,051.52,
  which reproduces the recorded `unrealisedPnlIdr` 1,051.52, so that fill is the entry.
- **Current market value:** 141,898.90 IDR at mark 6,511,830 (lines 25-26) = **15.13% of NAV**.
- **Unrealised result:** **+1,051.52 IDR** (line 27).
- **Why it is open:** the desk bought to target weight +1.00 on 2026-11-12 — order reason
  "AAPL-trend-fast10-slow20: target weight 1.00" (line 423) — and has not touched AAPL since.
  The risk approval sized it at 15% of NAV (`postPositionPctOfNav` 0.150047, line 438).
- **Backing strategy:** `AAPL-trend-fast10-slow20`, **status "promoted"**
  (strategies.json line 900), promoted 2026-12-01T16:56:04Z (line 965) on a pass from
  quality_assurance with 305-bar re-measurement (lines 958-963).
- **What would close it (each with an executed precedent in this book):**
  1. The strategy flips target weight to −1.00 (fast crosses back below slow). Desks close and
     reverse on that signal: `ord_mwd8hwme003`, reason "target weight changed sign", reduceOnly
     true, `postPositionPctOfNav` 0 (lines 447-472).
  2. The strategy is demoted at the desk's re-measurement and the position becomes an orphan.
     Forced exit precedent: `ord_mwq1q9c9009`, reason "orphan exit: strategy
     \"IWM-mean_reversion-entry1-5-period10\" is not promoted" (lines 150-175). The demotion
     path is live: XLE, XOM and CL carry `validation.refused` records dated 2026-12-01
     (strategies.json lines 80-85, 252-257, 1136-1141).
  - Risk-side context: no account kill switch is set and drawdown is 6.19% against the 25%
    ceiling, so nothing on the risk side is currently pushing this position out.

---

## Position 2 — GLD, short

- **Symbol / side / size:** GLD (etfs), sell, 0.02370978 units (snapshot lines 30-33).
- **Entry price:** not recorded in the position record. The open short is exactly the two most
  recent GLD sell fills: 0.022848 @ 6,120,721.98 on 2026-11-20 (`ord_mwokutrj005`, line 217)
  and 0.000862 @ 5,883,337.14 on 2026-11-24 (`ord_mwu2xtwj001`, line 122). Their sum is
  0.02370978. **Derived** weighted average entry ≈ 6,112,000 IDR
  ((139,846.23 + 5,070.14) / 0.02370978).
- **Current market value:** 144,864.34 IDR at mark 6,109,899.25 (lines 34-35) = **15.44% of
  NAV**. For a short this is the exposure that must be bought back, not a claim on it.
- **Unrealised result:** **+52.03 IDR** (line 36) — effectively at the money.
- **Why it is open:** the desk sold to target weight −1.00 on 2026-11-20 and added the small
  0.000862 leg on 2026-11-24, both under the reason "GLD-momentum-lookback30-threshold0:
  target weight -1.00" (lines 214, 119). A 15% NAV short, per `postPositionPctOfNav` 0.15.
- **Backing strategy:** `GLD-momentum-lookback30-threshold0`, **status "promoted"**
  (strategies.json line 280), promoted 2026-12-01T16:56:04Z (line 345) after a 305-bar
  re-measurement (sharpe 1.37, held-out 1.22, 98 trades, line 342).
- **What would close it:**
  1. The 30-bar momentum turns positive and the strategy flips target weight to +1.00 — a
     full close and reverse, the same "target weight changed sign" path as the AAPL precedent
     (`ord_mwd8hwme003`, lines 447-472). With `threshold: 0` (line 276) this variant is always
     ±1.00, so the flip is the normal exit.
  2. The strategy is demoted and the short is orphaned → forced exit precedent
     `ord_mwe95qfj003` on GLD itself, reason "orphan exit: strategy
     \"GLD-momentum-lookback30-threshold0\" is not promoted" (lines 361-386).
  3. If the desk moves GLD to the promoted sibling `GLD-momentum-lookback30-threshold0-02`
     (`threshold: 0.02`, status promoted, strategies.json lines 1324-1336), a |momentum| below
     2% gives a flat target and the short is closed into it.

---

## Findings

**F1 — No orphan position. Check performed and passed.** Both open positions reconcile to a
strategy whose `status` is `promoted`: AAPL → `AAPL-trend-fast10-slow20`
(strategies.json line 900), GLD → `GLD-momentum-lookback30-threshold0` (line 280). The rule
that the risk engine refuses a position with no promoted strategy behind it is not violated by
the book as it stands. The guard demonstrably fires: four orphan exits sit in the order history
— IWM (line 156), XOM (line 309), GLD (line 367), NVDA (line 395).

**F2 — Audit-trail gap (medium): the fills that built both open legs carry no backing-strategy
record.** `ord_mwd8hwod005`, the AAPL entry, has `warnings` and `measured` but **no
`backingStrategy` block** and no `strategyId`/`strategyPromotedAt` on the order (lines 416-445,
block at 429-443); the earlier AAPL entry `ord_mw9t6cic001` is the same (lines 503-531). The
larger GLD sell `ord_mwokutrj005` likewise has no `backingStrategy` (lines 220-235). Compare
the XMR orders, which do record it (lines 66-73, 103-110). Attribution today survives only
through the free-text `reason` field. This is not an orphan position, but for those fills the
snapshot does not itself prove the promotion that authorised the trade.

**F3 — Inconsistent promotion history on the GLD short (low-medium; needs the promotion
audit log to settle).** `ord_mwu2xtwj001` (2026-11-24) cites `backingStrategy.promotedAt`
1795154863611 = 2026-11-20T06:08Z (lines 142-143). The strategy record's current cycle is
`promotedAt` 1796144164475 = 2026-12-01T16:56:04Z with `demotedAt` 1794261521867 =
2026-11-09T21:58Z (strategies.json lines 345, 347). So the record shows the strategy demoted
*before* the 2026-11-20 sell that relied on a promotion, and re-promoted only on 2026-12-01.
Either an intermediate 2026-11-20 promotion existed and is no longer in the record, or the
2026-11-24 sell was approved against a stale promotion. The current `status` is `promoted`, so
the position is compliant now; the inconsistency is in the history, and the two permitted files
cannot resolve it.

## Open questions

- Which promotion authorised the GLD sells of 2026-11-20 and 2026-11-24? Settle from the
  promotion/audit history, not from the snapshot (F3).
- Does the desk act on a position that drifts through `maxPositionPct` 0.20 on mark-to-market,
  or is the cap enforced only pre-trade? Nothing in the snapshot shows a rebalance for drift; at
  20% of NAV the AAPL leg would need a mark near 8.61m IDR (+32%) and the GLD leg a further
  adverse move of similar size. Not decidable from these two files.
