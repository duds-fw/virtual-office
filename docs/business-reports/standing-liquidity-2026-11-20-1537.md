# Standing liquidity patrol — 2026-11-20 15:37

**Verdict: UNCHANGED.** Coverage, tradability, worst returns and hard limits are identical to the 15:27 baseline — only the generation timestamp advanced. No liquidity action required.

Source (sole authority): `business-market.json` `generatedAt` `1795160230899` (2026-11-20 07:37:10 UTC / 15:37 UTC+8); `business-snapshot.json` `generatedAt` `1795160230937`.

## Coverage
- 28 instruments; 26 tradable; `gaps` = `[]` (empty).

## Untradable instruments (2)
| Symbol | Exact reason | Bars | Missing sessions |
|---|---|---|---|
| CL | "30.4% of expected sessions missing" | 112 | 49 |
| GC | "no cached series" | 0 | — |

## Worst market returns (per-instrument returns, NOT book P&L)
- Worst 1d: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20d: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

## Delta vs 15:27 baseline
Baseline: 28 instruments / 26 tradable / `gaps` empty / CL + GC untradable / worst 1d AMZN −3.87% / worst 20d NVDA −31.21%. Every current figure matches. **Only the timestamp advanced** (15:27 → 15:37: market `generatedAt` 1795160230899, snapshot `generatedAt` 1795160230937); no instrument, reason, bar count or gap changed.

## Book context (not derived from market returns)
- 26 orders, all `filled`; 26 matching fills; 0 unsettled. 3 open positions (AAPL, GLD, IWM) unchanged.
- `account` has no `dailyChangePct` (that field exists only per-order in `riskApproval.measured`). Unrealised P&L is per-position `unrealisedPnlIdr`: AAPL −1888.22 IDR, GLD 0, IWM 0.

## Hard limits — UNCHANGED (none loosened)
`maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2 · `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05 · `maxOpenPositions` 6 · `maxDailyTrades` 20 · `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2 · `killSwitchFile` risk-kill-switch. `killSwitch` false.
