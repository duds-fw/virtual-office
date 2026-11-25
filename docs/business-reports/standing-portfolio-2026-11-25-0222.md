# Standing portfolio patrol — 2026-11-25 02:22

Source: `state/business-snapshot.json` and `state/business-market.json`; simulated IDR book only.

## Book

- Start capital: IDR 1,000,000. NAV IDR 928,144.25 (-7.19% vs start); cash IDR 933,411.28 (100.57% NAV).
- Gross IDR 282,488.57 (30.44% NAV); net IDR -5,267.03; leverage 0.30x.
- Realised P&L IDR -63,738.22; fees IDR 6,919.48; drawdown 7.19% (cap 25%).

## Exposure — valueIdr / account.nav

- Family equities: IDR 138,610.77 = 14.93% NAV.
- Family etfs: IDR 143,877.80 = 15.50% NAV.
- AAPL (equities, long): 0.02179094 units, IDR 138,610.77 = 14.93%; unrealised -IDR 2,236.61.
- GLD (etfs, short): 0.02370978 units, IDR 143,877.80 = 15.50%; unrealised +IDR 1,038.57.

## Risk — one integrity threat

- Four records have `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt`:
- `XLE-trend-fast10-slow20`: refused OOS Sharpe -0.75 below 0.5 floor; `demotedAt` 1794261521858.
- `XOM-trend-fast15-slow20`: refused OOS Sharpe -0.10 below 0.5; `demotedAt` 1794468977279.
- `XOM-trend-fast10-slow40`: refused OOS Sharpe 0.32 below 0.5 and 24 trades below 30; `demotedAt` 1794261521872.
- `JPM-mean_reversion-entry1-5-period10`: refused Sharpe 0.55 below 1; `demotedAt` 1794977870840.
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` disagree with those four refusals and demotions.
- Live caps are not breached: largest position 15.50% vs 20%, gross 30.44% vs 100%, leverage 0.30 vs 2, positions 2 vs 6, daily trades 0 vs 20.

## Opportunity — research only, not a trade

- `IWM-mean_reversion-entry1-5-period10`: Sharpe 1.53 vs floor 1, OOS 0.81 vs 0.5, 70 trades vs 30, 22 OOS vs 10, max drawdown 4.37% vs 25% cap on 301 bars.
- No IWM position is open (orphan exit filled); 114.05% turnover is the caveat. Research only, not a trade.

## Failures

- `CL-mean_reversion-entry1-period10` decision refused: 30.9% of expected sessions missing.
- NVDA untradable: +31.48% 1-day move exceeds the 30% cap. Neither CL nor NVDA is held.

## Action inside the mandate

- Hold the two-position book and cash buffer; place no order. Escalate the validation-metadata mismatch before any promotion-based sizing.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
