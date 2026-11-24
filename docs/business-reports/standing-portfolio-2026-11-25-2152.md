# Standing portfolio patrol — 2026-11-25 21:52

Source: `business-snapshot.json` and `business-market.json` (generated 2026-11-25). Simulated IDR book.

## Capital and NAV

- Start capital 1,000,000 IDR; NAV 928,144.25 IDR (-7.19% vs start).
- Cash 933,411.28 IDR; gross 282,488.57 IDR (30.44% NAV); net -5,267.03 IDR (-0.57% NAV).
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 7.19% (cap 25%).
- Leverage 0.30x (cap 2x); open positions 2 (cap 6); trades today 0 (cap 20).

## Exposure by family

| Family | Gross IDR | % NAV |
|---|---:|---:|
| Equities | 138,610.77 | 14.93% |
| ETFs | 143,877.80 | 15.50% |
| Total gross | 282,488.57 | 30.44% |

- AAPL long 0.02179094 units @ 6,360,935.76; 138,610.77 IDR (14.93% NAV), unrealised -2,236.61 IDR.
- GLD short 0.02370978 units @ 6,068,290.44; 143,877.80 IDR (15.50% NAV), unrealised +1,038.57 IDR.

## Risk — data integrity

- NVDA moved 31.48% in one day on 2026-11-23 (`ret1d` 0.31482514); plausibility cap 30% (`maxMoveLimitPct` 0.30).
- Instrument is `tradable: false` for that breach. No NVDA position is open; treat NVDA-derived results as suspect.

## Opportunity — research only, not a trade

- XOM-trend-fast10-slow30 is promoted after desk re-measurement on 301 bars: Sharpe 1.16, held-out Sharpe 0.70, 35 trades / 16 held-out, max drawdown 22.66% vs 25% ceiling.
- Market context: XOM last 156.90, 1d -1.93%, 20d -14.98%, `tradable: true`. No signal or order is implied.

## Action

- Ask the data owner to re-fetch and cross-check the 2026-11-23 NVDA bar; keep NVDA untradable until confirmed.

## Failures on record

- `NVDA-mean_reversion-entry1-period20` and `XLE-trend-fast10-slow20` both remain `research` in the strategy registry — neither is promoted and neither may open risk. The snapshot's `demotions` and `refusals` arrays are empty, so no formal demotion or validation-refusal record is claimed here.
- 33 of 40 candidates in `business-candidates.json` fail at least one gate; the two NVDA candidates in the current file fail on Sharpe (and CL's evidence is defective).
- CL: 51 missing sessions (30.9%); GC: no cached series; both `tradable: false`.
- Book is down 7.19% with realised losses and fees; no claim of positive or real returns.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
