# Standing Execution-Book Patrol — 2026-12-10 19:18 UTC

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10 snapshot).

## Book snapshot
- NAV 905,991 IDR | Gross 136,023 IDR (15.0%) | Net -136,023 IDR | Drawdown 9.40%
- Open positions: **1 / 6** | Trades today: 0/20 | Kill switch: OFF

## Open positions
| Symbol | Market | Side | Units | Avg price (IDR) | Value (IDR) | Unrealised PnL (IDR) | Recommendation |
|---|---|---:|---:|---:|---:|---:|---|
| GLD | etfs | short | 0.02098775 | 6,481,046.25 | 136,022.57 | 0 | **HOLD** |

## Rationale
- GLD short is the promoted strategy position (GLD-momentum-lookback30-threshold0); desk decision: "already at target" (skipped). No signal to change.
- Position is 15.0% of NAV (75% of 20% per-instrument cap) — within limits; not adding.
- No stop/exit trigger evident in snapshot; unrealised flat at entry. Close only on strategy exit signal or risk-engine-directed risk reduction.

## Action
No change. Monitor GLD for exit signal; any closing order must pass `node /home/stocks/virtual-office/risk-engine.js check` (risk-reducing orders are never blocked).
