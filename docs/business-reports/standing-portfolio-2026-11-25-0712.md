# Standing portfolio patrol — 2026-11-25 07:12

Source: `state/business-snapshot.json`, `state/business-market.json` (both 2026-11-25). Simulated book only.

## Account
- Start capital: 1,000,000 IDR (simulated).
- NAV: 933,396.1854083331 IDR; cash 933,411.2827094197 IDR.
- Gross: 281,307.4552336553 IDR (30.14% NAV); net: -15.097301086614607 IDR.
- Realised P&L: -63,738.22499143033 IDR; fees: 6,919.480564493683 IDR.
- Drawdown: 6.660381459166692% (cap 25%); leverage 0.30138054947223897 (cap 2).
- Open positions: 2; trades today: 0; kill switch: false.

## Exposure (% of NAV = valueIdr / account.nav, recomputed)
- Equities: 140,646.17896628432 IDR = 15.07%.
- ETFs: 140,661.27626737094 IDR = 15.07% (short).
- AAPL buy 0.02179093985297899 @ 6,454,342.03 IDR: 140,646.17896628432 IDR = 15.07%; unrealised -201.20054166931698 IDR.
- GLD sell 0.023709775007278763 @ 5,932,628.05 IDR: 140,661.27626737094 IDR = 15.07%; unrealised +4,255.091505926049 IDR.

## Risk
- Live caps hold: maxPositionPct 20% vs 15.07% per name (tightest, 75.3% used); gross 100% vs 30.14%; drawdown 25% vs 6.66%; maxOpenPositions 6 vs 2.
- Bigger integrity threat: `XLE-trend-fast10-slow20` has `validation.result: "pass"` but nested `validation.refused` at `2026-11-25T07:12:09.573Z` ("out-of-sample sharpe -0.97 is below 0.5") and `demotedAt: 1794261521858`.
- Same pattern: `XOM-trend-fast15-slow20` refused for OOS Sharpe -0.24; `XOM-trend-fast10-slow40` refused for 0.40 Sharpe and 24 trades; `JPM-mean_reversion-entry1-5-period10` refused for Sharpe 0.55 — all keep `result: "pass"` plus `demotedAt`.
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` disagree with those nested refusals/demotions.
- ID check: the 0.55 refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (AAPL promoted, clean). `XOM-trend-fast15-slow20` is XOM, not XLE. Promoted XOM strategy is `XOM-trend-fast10-slow30`.

## Opportunity — research only, not a trade
- CL last 99.24; ret20d +7.67%, ret1d +1.34%; `CL-mean_reversion-entry1-period10` measured Sharpe 1.19, OOS Sharpe 4.87 on 10 OOS trades.
- CL is non-tradable: 51 of 115 bars missing (30.7%); decision `refused`. No order implied.

## Action inside mandate
- Keep the two promoted book positions unchanged and carry the validation-integrity discrepancy forward for desk review; no new order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
