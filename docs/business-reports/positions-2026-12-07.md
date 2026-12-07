# Position and Portfolio Review — 2026-12-07

## Portfolio summary

- NAV IDR 910,028.72; cash IDR 1,049,229.42 (115.3% of NAV); gross exposure IDR 139,200.70 (15.3% of NAV); net exposure -IDR 139,200.70.
- Leverage 0.15x against a 2.0x cap; realised PnL -IDR 80,532.42; fees paid IDR 9,438.86; drawdown 9.0% against a 25% ceiling; open positions 1 of a 6-position max.
- Single open position, fully funded by cash; no utilisation of leverage beyond it.

## Open positions

### GLD (etfs) — short, 15.3% of NAV

- Instrument: GLD, market etfs, side sell (short), 0.021799 units, average entry IDR 6,385,572.37, mark IDR 6,385,572.37, value IDR 139,200.70 (15.30% of NAV).
- Why it is open: GLD-momentum-lookback30-threshold0 signalled target weight -1.00 (30-bar momentum below threshold) in the 2026-12-06/07 rebalance; the desk closed the prior GLD long (ord_mx9uqtdr005, "target weight changed sign") and opened this short (ord_mx9uqtf0007, "target weight -1.00"). Today's desk decision for the strategy: skipped — already at target.
- Promoted strategy: GLD-momentum-lookback30-threshold0 (status promoted; promoted by QA; validation passes all five criteria — Sharpe 1.23, out-of-sample Sharpe 0.74, 101 trades, 30 out-of-sample trades, drawdown 13.9%). Thesis: docs/business-reports/thesis-2026-11-27.md.
- Unrealised result: IDR 0 (mark equals average entry; 0.00%).
- What would make me close it: (a) momentum flips — GLD price rises back above the 30-bar threshold and target weight moves from -1.00 to 0 or +1.00; (b) strategy demotion — a desk re-measurement failing promotion criteria (Sharpe below 1 or out-of-sample Sharpe below 0.5) triggers an orphan exit (reduce-only, backing strategy null); (c) risk limits — drawdown reaching the 25% ceiling (currently 9.0%), the 2x leverage cap, the 5% daily-loss limit, or the kill switch; (d) a desk rebalance lowering target weight.

## Findings

No open position lacks a promoted backing strategy: the single open GLD short is backed by the promoted GLD-momentum-lookback30-threshold0. The risk engine's orphan-exit path is visible in recent history and has closed every position whose backing strategy lost promotion — XMRUSD (ord_mxbb9tmy001), IWM (ord_mwq1q9c9009), XOM (ord_mwk6t684001), the GLD long (ord_mwe95qfj003) and NVDA (ord_mwe95qen001) — each recorded as "orphan exit: strategy ... is not promoted", each reduce-only, each leaving its symbol at zero position. None of those remain open.

## Portfolio notes

- Capacity: 1 of 6 open-position slots used; leverage 0.15x of a 2.0x cap; drawdown 9.0% of a 25% ceiling. Headroom exists but is unused because the promoted set (GLD momentum, IWM mean reversion, AAPL trend, XMRUSD mean reversion) produced no entry signals today beyond GLD already at target.
- Realised losses (-IDR 80,532.42) plus fees (-IDR 9,438.86) account for the NAV gap versus initial capital of IDR 1,000,000; no unrealised PnL is open.
- Cash-heavy (115% of NAV) reflects completed orphan exits and closed AAPL/XOM/IWM/XMRUSD positions; redeployment awaits promoted-strategy signals.
- Refusals today: none (refusalCount 0); kill switch off.