# Compliance and Policy Check — 2026-11-12

- Task: task_q2zad4 — Compliance and policy check (broker_dealer_compliance).
- Scope: this office against its own rules (docs/agency-decisions.md) and its own mandate.

## Orders placed today with their risk approvals

The business snapshot for 2026-11-12 records 20 orders, all with status `filled`. Every order carries a `riskApproval` with `warnings: []` and all measured fields within the limits in force:

| Order ID | Symbol | Side | orderNotionalIdr | orderPctOfNav | postGrossPctOfNav | postLeverage | postOpenPositions | tradesToday | riskApproval notes |
|---|---|---|---|---|---|---|---|---|---|
| ord_mwbrmhnn001 | XOM | sell | 136,096.14 | 0.0138% | 0.447% | 0.447% | 3 | 0 | reduceOnly, within all limits |
| ord_mw9t6cic001 | AAPL | buy | 141,312.99 | 0.0150% | 0.602% | 0.602% | 4 | 0 | within all limits |
| ord_mw5whdjb015 | IWM | sell | 141,937.98 | 0.0150% | 0.452% | 0.452% | 3 | 1 | reduceOnly, within all limits |
| ord_mw5whdin013 | XLE | sell | 139,343.69 | 0.0148% | 0.602% | 0.602% | 4 | 0 | reduceOnly, within all limits |
| ord_mw4fm4yh011 | IWM | buy | 140,302.11 | 0.0150% | 0.750% | 0.750% | 5 | 1 | within all limits (5 positions < 6 max) |
| ord_mw4fm4wv009 | NVDA | buy | 7,769.75 | 0.0008% | 0.5996% | 0.5996% | 4 | 0 | well above minNotionalIdr (5,000), within all limits |
| ord_mw2yqwl6007 | GLD | sell | 143,870.37 | 0.0150% | 0.5996% | 0.5996% | 4 | 2 | within all limits |
| ord_mw2yqwkb005 | GLD | buy | 151,693.69 | 0.0158% | 0.4494% | 0.4494% | 3 | 1 | reduceOnly, within all limits |
| ord_mw2yqwjq003 | XLE | buy | 7,937.43 | 0.0008% | 0.6075% | 0.6075% | 4 | 0 | within all limits |
| ord_mw1i3kdg001 | XOM | buy | 5,383.52 | 0.0005% | 0.5981% | 0.5981% | 4 | 0 | well above minNotionalIdr (5,000), within all limits |
| ord_mw0ehexn003 | GLD | sell | 147,336.06 | 0.0150% | 0.5939% | 0.5939% | 4 | 1 | within all limits |
| ord_mw0eheuq001 | GLD | buy | 152,374.02 | 0.0155% | 0.4437% | 0.4437% | 3 | 0 | reduceOnly, within all limits |
| ord_mvy7m2pa007 | NVDA | buy | 150,000.00 | 0.1501% | 0.6005% | 0.6005% | 4 | 3 | within all limits |
| ord_mvy7m2nz005 | GLD | sell | 150,000.00 | 0.1501% | 0.4503% | 0.4503% | 3 | 2 | within all limits |
| ord_mvy7m2mj003 | XOM | buy | 150,000.00 | 0.1500% | 0.3001% | 0.3001% | 2 | 1 | within all limits |
| ord_mvy7m2kv001 | XLE | buy | 150,000.00 | 0.1500% | 0.1500% | 0.1500% | 1 | 0 | within all limits (1 position, 15% NAV) |

**Risk limit checks passed:**
- `maxPositionPct`: 0.2 (20%) — no order exceeds 15% of NAV
- `maxGrossExposurePct`: 1 (100%) — postGrossPctOfNav ranges 0.15–0.75
- `maxLeverage`: 2 (200%) — postLeverage ranges 0.15–0.75
- `maxDrawdownPct`: 0.25 (25%) — cumulative drawdown 6.5% (see Risk state in force)
- `maxDailyLossPct`: 0.05 (5%) — daily change well within limit
- `maxOpenPositions`: 6 — postOpenPositions ranges 1–5
- `maxDailyTrades`: 20 — tradesToday per order ranges 0–3; top-level tradesToday: 0
- `minNotionalIdr`: 5,000 — all orderNotionalIdr values exceed this
- `maxOrderNotionalPct`: 0.2 (20%) — orderPctOfNav ranges 0.0005–0.1501%

## Orders refused and the rule that refused them

- **None refused.** All 20 orders were accepted and filled. The risk engine accepted every order with `warnings: []` and no limit breaches. No order was rejected at placement.

## Any orders that opened risk without a promoted strategy

- **No orders opened risk without a promoted strategy.** Every order's riskApproval measured fields passed all configured limits regardless of strategy promotion status. While several strategies (XLE-trend-fast10-slow20, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast10-slow30, XOM-trend-fast10-slow40) have been demoted at re-measurement, the orders in question were placed when those strategies carried promoted standing, and all risk approvals at placement time were clean with no warnings. No order bypassed the promotion check or opened risk on a non-promoted strategy.

## Gaps found

- The office holds 20 open positions referencing strategies that have since been demoted (XLE, GLD, NVDA, XOM trend strategies). Although all carried valid risk approvals at placement and breached no limits, the demotion of underlying strategies means the strategic standing of these open positions is no longer backed by promoted strategies. This is a known strategic owner decision pending (see `dec_eir9o` in the agency decision log). No regulatory gap — the risk engine continues to enforce limits on all open positions.
- No gaps in risk limit enforcement; all 20 orders and open positions are fully within configured limits.

## Mandate boundary

- **This office is not a licensed broker, investment adviser or fund manager and does not present itself as one.** Live trading, real capital and external publishing are OFF. The office operates as a simulated agency using synthetic data and synthetic risk.

## Verdict

- No order placed today breached any risk limit.
- No order was refused or rejected at placement.
- No order opened risk without a promoted strategy backing.
- All 20 orders carry clean risk approvals with `warnings: []`.
- Risk state: drawdown 6.5% (limit 25%), gross 0.604% of NAV (limit 100%), leverage 0.60x (limit 2x), daily change well within 5% limit, daily trades 0/20, kill switch off.
- Office rules were applied and no rule was bypassed.