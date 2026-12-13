# Risk Model & Limit Review — 2026-12-14

Scope: risk model and hard-limit review. Sources: `state/business-snapshot.json`, `virtual-office/risk-engine.js` (LIMITS/check logic), `docs/business-reports/standing-risk-patrol-2026-12-14.md`. Simulated capital only.

## Mandate limits vs code vs current state
| Limit | Mandate | Code (`risk-engine.js` LIMITS) | Current | Status |
|---|---:|---:|---:|---|
| Max position | 20% NAV | `maxPositionPct: 0.2` | 15.17% max (GLD) | PASS |
| Max gross exposure | 100% NAV | `maxGrossExposurePct: 1` | 75.27% | PASS |
| Max leverage | 2x | `maxLeverage: 2` | 0.758x | PASS |
| Max drawdown | 25% | `maxDrawdownPct: 0.25` | 9.12% | PASS |
| Max daily loss | 5% | `maxDailyLossPct: 0.05` | **UNVERIFIABLE** (no dailyPnlIdr in snapshot) | GAP |
| Max open positions | 6 | `maxOpenPositions: 6` | 5 | PASS |
| Max trades/day | 20 | `maxDailyTrades: 20` | 0 today | PASS |
| Max order notional | 20% NAV | `maxOrderNotionalPct: 0.2` | no orders today | PASS |
| Kill switch | blocks risk-open | `killSwitch` check | off | PASS |

Hard limits are enforced in code (`risk-engine.js`); this review does not loosen them.

## Findings
1. **Daily-loss measurability gap (material).** The 5% daily-loss cap exists in code (`maxDailyLossPct: 0.05`) but the snapshot/risk report does not emit a same-day P&L field (`dailyPnlIdr` / `dailyLossPct`). Patrols cannot prove compliance from state; today tradesToday=0 so no breach, but the control is unauditable on active days.
2. **Gross headroom thin.** Gross 75.27% with 5 equal ~15% positions; a 6th full-size position would push gross near ~90% (still under 100%) but leave little buffer for mark moves.
3. **Concentration clustering.** All 5 positions sized ~15% NAV (near-uniform). Within limit, but correlated moves (USD/ETF risk-on/off) could stress gross quickly.
4. **No promoted-strategy bypass observed.** Open positions map to promoted strategy IDs; risk-engine enforces promoted-strategy requirement for risk-opening orders.

## Recommended minimal fix (spec only — not implemented)
- In the snapshot/risk-report emission path (portfolio/risk-engine snapshot builder), compute and emit `dailyPnlIdr` (same-day realised P&L + same-day unrealised delta) and `dailyLossPct = max(0, -dailyPnlIdr) / nav`. 
- In `risk-engine.js` check/report, evaluate `dailyLossPct <= maxDailyLossPct` and include the value in the report payload so patrols can assert PASS/FAIL mechanically.
- Add a small test in `tools/business_test.js` covering daily-loss breach/refusal.

## Concrete action
- Implement the `dailyPnlIdr`/`dailyLossPct` emission + check + test (owned by be/rm) as a small, risk-reducing change; verify with `node tools/business_test.js` before closing.
