# Positions — 2026-12-06

**Source:** `state/business-snapshot.json` (date 2026-12-06, generatedAt 1796540851155), read-only. Simulated paper book; live trading, real capital and publishing are off. Observation only: no order placed, recommended or prepared.

## Book state
- NAV 910,028.72 IDR | cash 1,049,229.42 | gross 139,200.70 (15.30% of NAV) | net -139,200.70 | leverage 0.1530x | realised -80,532.42 | fees 9,438.86
- Drawdown 9.00% | open positions 1 (max 6) | tradesToday 1 (max 20) | kill switch off | refusals 0
- Limits in force (risk.limits): position 20% of NAV, gross 100%, leverage 2x, drawdown 25%, daily loss 5%

## Open positions (1)

| Symbol | Side | Units | Entry avg IDR | Mark IDR | Value IDR | % NAV | Unrealised IDR |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | sell (short) | 0.021799251923147474 | 6,385,572.37 | 6,385,572.37 | 139,200.70 | 15.30% | 0.00 |

Entry = fill `fil_mx9uqtf0008` / order `ord_mx9uqtf0007` (sell GLD, 0.021799251923147474 units @ 6,385,572.37 IDR). Mark equals entry, so unrealised P&L is exactly 0.

## Position detail

### GLD — short, 0.021799251923147474 units (~15.30% of NAV)

- **Why it is open.** The desk opened it on strategy signal `GLD-momentum-lookback30-threshold0: target weight -1.00` (order `ord_mx9uqtf0007`, filled `fil_mx9uqtf0008` @ 6,385,572.37). Today's desk decision for that strategy is `skipped / already at target`, i.e. the short is at its target weight and no rebalance is required. There is no newer GLD fill; the position simply holds.
- **Promoted strategy behind it.** `GLD-momentum-lookback30-threshold0` ("GLD 30-bar momentum", etfs, momentum, lookback 30, threshold 0) — `status: "promoted"`, promotedAt 1796540850722, promotedBy `quality_assurance`. Validation result `pass` (evidence `docs/business-reports/validation-2026-12-01.md`; re-measured on 309 bars 2025-09-15 to 2026-12-04): in-sample Sharpe 1.23, held-out Sharpe 0.74, 101 trades, 30 held-out trades, drawdown 13.9%. The related variant `GLD-momentum-lookback30-threshold0-02` is demoted (refused: out-of-sample Sharpe 0.44 < 0.5) and is not backing this position; only the base id is.
- **Unrealised result.** 0.00 IDR. Mark 6,385,572.37 IDR equals the entry average exactly, so there is no unrealised gain or loss yet; the position is flat to entry.
- **What would make me close it.**
  1. Strategy signal reversal: `GLD-momentum-lookback30-threshold0` target weight changes from -1.00 to 0 (flat) or +1.00 (long) — the desk would then issue a reduceOnly buy to close/flip, as it did for GLD itself earlier (`ord_mx9uqtdr005`, "target weight changed sign").
  2. Strategy demotion: if `GLD-momentum-lookback30-threshold0` loses promotion on re-measurement (as happened to `XMRUSD-mean_reversion-entry2-period30` and `GLD-momentum-lookback30-threshold0-02`), the desk's orphan-exit logic closes the position with a reduceOnly market order ("orphan exit: strategy … is not promoted"), as it just did for XMRUSD (`ord_mxbb9tmy001`).
  3. Risk breach: position exceeds the 20% of NAV cap (currently 15.30%, headroom 4.70 pp / ~42,773 IDR), gross exposure over 100%, leverage over 2x, drawdown over 25% (currently 9.00%), daily loss over 5%, kill switch engaged, or open positions over 6.
  4. Owner/desk manual decision to exit (no such instruction in this snapshot).

## Finding check — positions without a promoted strategy behind them

Scanned the single open position against the promoted-strategy set. `GLD` (short) is backed by `GLD-momentum-lookback30-threshold0`, which is `status: "promoted"` with a passing validation. **No open position lacks a promoted strategy behind it; no finding of that type.**

Context for the closed side of the book (not open positions, for traceability): two other symbols were flattened by reduceOnly exits in this period — `XMRUSD` via orphan exit because `XMRUSD-mean_reversion-entry2-period30` is not promoted (demoted 1796529489155, sharpe 0.93 < 1), and `AAPL` via a legitimate signal reversal (`AAPL-trend-fast10-slow20: target weight changed sign`) while that strategy remains promoted. Neither leaves an open position. Two promoted strategies in the book's universe (`IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`) currently show `skipped / no entry signal`, so they hold no position — consistent with "no entry signal", not a finding.

## Risk read on the single position
- 15.30% of NAV vs 20% cap → 4.70 pp headroom.
- Gross exposure 15.30% vs 100% cap; leverage 0.153x vs 2x; drawdown 9.00% vs 25%.
- No bid/ask, spread, quote, depth or volume in the file; all orders are market and fills are full size at order price, so execution quality is not measurable from any file.

**Verdict:** hold the GLD short. It is at target weight under a promoted, validation-passing strategy, flat to entry (0 unrealised), and inside every risk limit; nothing in the snapshot supports a close.
