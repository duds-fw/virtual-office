# Standing Compliance Report — 2026-11-26 (09:02 UTC)

## Snapshot
- Date: 2026-11-26 | Capital: 1,000,000 IDR
- NAV: 933,396.19 IDR | Cash: 933,411.28 IDR | Gross: 281,307.46 IDR | Net: -15.10 IDR
- Leverage: 0.30 | Realized PnL: -63,738.22 IDR | Fees paid: 6,919.48 IDR
- Drawdown: 6.66% | Open positions: 2 (AAPL buy 140,646.18 IDR; GLD sell 140,661.28 IDR)
- Trades today: 0 | Kill switch: OFF

## Risk Limits — all within bounds
| Limit | Ceiling | Current | Status |
|---|---|---|---|
| Drawdown % | 25.0% | 6.66% | OK |
| Leverage | 2.00 | 0.30 | OK |
| Gross exposure % | 100% | 30.1% | OK |
| Open positions | 6 | 2 | OK |
| Daily trades | 20 | 0 | OK |
| Kill switch | — | OFF | OK |

## Orders / Refusals
- Orders in snapshot: all status `filled`; risk-approval warnings: none on any order.
- Refusals recorded: 0 (refusalCount 0).
- Decisions: 6 desk skips (no entry signal / already at target) — no compliance action.

## Notable compliance event
- Strategy `CL-mean_reversion-entry1-period10` demoted by quality_assurance: promotion refused — 9 out-of-sample trades is below the 10-trade floor. Strategy remains `research` only; no live exposure. (Demotion at 1795642971681.)

## Verdict
Clear. No order or refusal requiring escalation; all positions, leverage, drawdown and trade counts within configured limits; one research-only strategy demoted for insufficient OOS sample.

File: /home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0902.md