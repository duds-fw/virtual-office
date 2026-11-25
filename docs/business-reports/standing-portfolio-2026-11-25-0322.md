# Standing portfolio patrol — 2026-11-25 03:22

Sources: `state/business-snapshot.json`, `state/business-market.json` (generated 2026-11-25). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; 2 open positions; leverage 0.30; 0 trades today.
- Exposure by market family, fresh `valueIdr / account.nav`: equities 140,646.18 (15.07%, AAPL); ETFs 140,661.28 (15.07%, GLD). XOM/IWM/NVDA/XLE flat.
- Open: AAPL buy 0.02179094 @6,454,342.03 = 140,646.18 (15.07% NAV), unrealised -201.20; GLD sell 0.02370978 @5,932,628.05 = 140,661.28 (15.07% NAV), unrealised +4,255.09.

## Risk (one)
- Tightest limit: maxPositionPct 20.00% vs 15.07% each — 75.3% consumed, 4.93 pp headroom. Gross 30.14%/100%, leverage 0.30/2, drawdown 6.66%/25%, positions 2/6, daily trades 0/20; kill switch off.

## Opportunity (research only, not a trade)
- `CL-mean_reversion-entry1-period10`: Sharpe 1.19, OOS 4.87, 46/10 trades, maxDD 9.2%; CL last 99.24, +1.34% 1d, +7.67% 20d. CL is non-tradable (30.7% of sessions missing, 51 gaps); tick decision "refused". No order.

## Failures / integrity
- Four records hold `validation.result: "pass"` with nested `validation.refused` plus `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97 < 0.5), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 < 1), `XOM-trend-fast15-slow20` (OOS -0.24 < 0.5), `XOM-trend-fast10-slow40` (OOS 0.40 < 0.5; 24 trades < 30).
- `XOM-trend-fast15-slow20` is an XOM rule (equities, fast 15/slow 20), not XLE; XLE ids are `XLE-trend-fast10-slow20` and `XLE-trend-fast10-slow30`.
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` contradict those records and the refused CL decision. Treat pass flags as stale pending reconciliation.

## Action (inside mandate)
- Escalate the stale validation/demotion flags for reconciliation; leave both targets unchanged and keep monitoring the 20% single-position cap.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
