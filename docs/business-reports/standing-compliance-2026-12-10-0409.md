# Standing Compliance Patrol — 2026-12-10 04:09 UTC

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 2026-12-10T04:06:09Z, date 2026-12-10)

## Scope
Patrol for orders/refusals worth noting and rule compliance. Boundaries: live trading OFF, real capital OFF, external publishing OFF.

## Kill switch / limits
- Kill switch: OFF.
- Drawdown: 9.40% of 25% limit — within limit.
- Gross exposure: 15.01% of NAV (limit 100%) — within limit.
- Leverage: 0.15x (limit 2.0x) — within limit.
- Daily trades: 3 / 20 — within limit.
- Open positions: 1 / 6 — within limit.
- No live trading / real capital / real-money credentials enabled (simulated book only).

## Orders reviewed (most recent 4)
| Order | Symbol | Side | Notional (IDR) | % NAV at check | Status | Risk approved | Backing strategy | Promoted by |
|---|---|---|---:|---:|---|---|---|---|
| ord_mxh12tmb005 | AAPL | sell 0.02098 | 135,796 | (reduce-only) | filled | yes (warnings none) | AAPL-trend-fast10-slow20 | quality_assurance |
| ord_mxh12tlc003 | GLD | sell 0.0210 | 136,023 | 15.00% | filled | yes (warnings none) | GLD-momentum-lookback30-threshold0 | quality_assurance |
| ord_mxh12tka001 | GLD | buy 0.0218 | 141,282 | (reduce-only) | filled | yes (warnings none) | GLD-momentum-lookback30-threshold0 | quality_assurance |
| ord_mxfxk0h9001 | AAPL | buy 0.0210 | 136,653 | 15.00% | filled | yes (warnings none) | AAPL-trend-fast10-slow20 | quality_assurance |

## Findings
- All reviewed orders carry `riskApproval` with measured limits and a backing promoted strategy (`promotedBy: quality_assurance`). No order opened risk without a promoted strategy.
- No order exceeded max order notional (20% NAV) or position/gross limits at time of check.
- Reduce-only orders (AAPL sell, GLD buy) correctly marked reduce-only.
- Refusals: none recorded in snapshot (`refusals` empty, `refusalCount` 0).
- No evidence of live trading, real capital, or external publishing enablement.

## Issues worth noting
- None. Routine activity is within policy.

Verdict: **CLEAR.** No refusals or rule breaches observed; all sampled orders risk-approved and backed by promoted strategies.
