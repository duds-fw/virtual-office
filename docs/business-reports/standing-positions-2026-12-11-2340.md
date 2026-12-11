# Standing Execution-Book Patrol — 2026-12-11

- **Task:** task_2gfd0h | **Owner:** trader (trader_execution) | **Phase:** Monitoring | **Date:** 2026-12-11 23:40 UTC
- **Produced by:** orchestrator (direct; 3 researcher delegations cancelled this tick)

## Open positions (business-snapshot.json, 2026-12-10)
| Symbol | Market | Side | Units | Avg (IDR) | Mark (IDR) | Value (IDR) | Unrealised (IDR) |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.02199821 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | +5,569.24 |
| IWM | etfs | buy  | 0.02816217 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 0.00 |

- NAV 911,274 IDR | cash 911,274 IDR | gross 273,468 IDR (30.0% NAV) | net 0 | leverage 0.31x
- Realised PnL -83,471 IDR | fees 10,824 IDR | drawdown 8.9% (limit 25%)
- Risk: kill switch OFF | trades today 2/20 | open 2/6 | max position 20% NAV / max gross 100% / max DD 25%

## What I would close
- **Nothing now.** Both positions are within limits (each ~15% NAV, gross 30%) and backed by promoted strategies (GLD momentum lookback30 family; IWM mean_reversion entry1.5 period10). GLD short is modestly profitable (+5,569 IDR); IWM is flat at mark.
- **Close/trim triggers:** any position >20% NAV; gross >100% or leverage >2x; drawdown approaching 25% or day loss approaching 5%; kill switch ON; strategy demoted/retired; or a data-integrity gap on the instrument. Risk-reducing exits are never blocked.

## Recommendation
Hold. Book clean, limits comfortable, no forced exit.
