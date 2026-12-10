# Standing Positions Patrol — 2026-12-10 17:09 UTC

**Task:** task_xkkvpl (Standing execution-book patrol) | **Owner:** trader | **Produced by:** orchestrator (direct; 3 delegations cancelled)

## Book snapshot
- NAV 905,991 IDR | cash 1,042,014 IDR | gross 136,023 IDR (15.0% NAV) | leverage 0.15x
- Open positions: 1 / 6 | Trades today: 0 / 20 | Kill switch: OFF
- Drawdown: 9.40% (limit 25%) | Daily loss limit: 5% | Realised PnL: -83,471 IDR | Fees: 10,538 IDR

## Open positions (all)
| Symbol | Market | Side | Units | Avg (IDR) | Mark (IDR) | Value (IDR) | Unrealised (IDR) | Action |
|---|---|---:|---:|---:|---:|---:|---:|---|
| GLD | etfs | sell | 0.02098775 | 6,481,046.25 | 6,481,046.25 | 136,022.57 | 0 | HOLD |

## Decision
- **Nothing to close.** Single open position (GLD short) is flat (unrealised 0), within all limits, backed by promoted strategy `GLD-momentum-lookback30-threshold0` (promoted by quality_assurance). No orphan exposure, no limit breach, no kill-switch signal.
- **Would close only if:** strategy is demoted/retired (then reduce-only exit), risk limit breached, or kill switch activated. None apply.

## Recommendation
- **Hold.** Execution book clean; continue routing all orders through risk-engine pre-trade check.
