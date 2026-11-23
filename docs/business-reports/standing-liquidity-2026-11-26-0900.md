# Standing Liquidity Patrol — 2026-11-26 09:00

**Verdict: NO TOKEN OPTIMISATION OPPORTUNITIES IDENTIFIED for 2026-11-26.** Coverage, tradability, worst returns and hard limits are unchanged from the previous tick — only the generation timestamp advanced. No liquidity action required.

Source (sole authority): `business-market.json` `date` `2026-11-24`; `generatedAt` `1795459329512`; `business-snapshot.json` `generatedAt` `1795459329538`.

## Coverage
- 28 instruments; 26 tradable; `gaps` = `[]` (empty).

## Untradable instruments (2)
| Symbol | Exact reason | Bars | Missing sessions |
|---|---|---|---|
| CL | "30.2% of expected sessions missing" | 112 | 34 |
| GC | "no cached series" | 0 | — |

## Worst market returns (per-instrument returns, NOT book P&L)
- Worst 1d: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20d: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

These are per-instrument market price returns, not the book's profit and loss or account daily change. The `account` object carries no `dailyChangePct` field; the only `dailyChangePct` is the per-order `order.riskApproval.measured.dailyChangePct`. Do not read either figure above as an account daily change.

## Delta vs 09:00 baseline
Baseline: 28 instruments / 26 tradable / `gaps` empty / CL + GC untradable / worst 1d AMZN −3.87% / worst 20d NVDA −31.21%. Every current figure matches. **Only the timestamp advanced** (09:00 → previous tick); no instrument, reason, bar count or gap changed.

## Book context (not derived from market returns)
- 2 open positions: AAPL (equities buy), GLD (etfs sell) — unchanged.
- `account` has no `dailyChangePct` (that field exists only per-order in `riskApproval.measured`). Unrealised P&L is per-position `unrealisedPnlIdr`: AAPL −4519.48 IDR, GLD 5121.31 IDR.
- 26 orders, all `filled`; 26 matching fills; 0 unsettled.

## Hard limits — UNCHANGED (none loosened)
`maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2 · `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05 · `maxOpenPositions` 6 · `maxDailyTrades` 20 · `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2 · `killSwitchFile` risk-kill-switch. `killSwitch` false.

## Token optimisation summary
No new optimisation opportunities, token-saving findings, provider changes, or summarisation improvements have appeared since the last patrol. The instrument universe remains stabilised at 26 tradable instruments with 2 excluded for data integrity (CL: excessive missing sessions; GC: no cached series). No instrument has been reclaimed or added to the tradable universe. The next patrol will re-assess if any missing-session counts improve or if GC receives a cached series.