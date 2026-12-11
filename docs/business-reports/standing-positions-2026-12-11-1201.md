# Standing Positions Patrol — 2026-12-11 12:01 UTC

- Task: `task_ujfhc8` (role: trader, phase: Monitoring)
- Source: `/home/stocks/state/business-snapshot.json` (facts from orchestrator tick context; read-only)

## Open positions (2/6)
| Symbol | Market | Side | Units | Avg (IDR) | Mark (IDR) | Value (IDR) | Unrealised (IDR) |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.0219982078 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | +5,569.24 |
| IWM | etfs | buy  | 0.0281621701 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 0.00 |

## Assessment
- Net exposure 0 IDR (equal long/short). Gross 273,468 IDR (30% NAV). No position over 20% NAV limit.
- GLD short is profitable (+5,569 IDR); thesis intact while momentum holds. IWM long is flat at entry mark.
- No refusal, no kill switch, trades today 2/20.

## Action
- **Nothing to close now.** Both positions are within limits and aligned with promoted strategies (GLD momentum, IWM mean reversion). Would close GLD if momentum signal reverses or drawdown approaches limit; would close IWM if mean-reversion signal invalidates or mark drops materially below entry with no reversion evidence.
