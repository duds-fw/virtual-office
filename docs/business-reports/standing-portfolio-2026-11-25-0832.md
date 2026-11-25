# Standing Portfolio Patrol — 2026-11-25 08:32

Source: state/business-snapshot.json (1795595529838), state/business-market.json (1795595529826).

## Book
- Start capital 1,000,000 IDR simulated. NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.30.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66%. 2 open positions; 0 trades today; killSwitch false.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL 140,646.18 = 15.07% NAV; buy; unrealised -201.20.
- ETFs: GLD 140,661.28 = 15.07% NAV; sell; unrealised +4,255.09.
- Both legs round to 15.07%; combined gross 30.14% NAV. No other family exposed.

## Risk (one)
- Tightest limit: maxPositionPct 0.20. AAPL 15.07% and GLD 15.07% leave 4.93pp each; gross 30.14% vs 100% cap, leverage 0.30 vs 2.00, drawdown 6.66% vs 25%, open 2 vs 6, daily trades 0 vs 20.

## Opportunity (research only, not a trade)
- CL-mean_reversion-entry1-5-period10: Sharpe 2.36, OOS Sharpe 2.55, maxDD 1.85%; but 22 trades (<30) and 5 OOS (<10), validation fail. CL non-tradable: 30.7% expected sessions missing (51), last 99.24, ret20d +7.67%. Research only.

## Action inside mandate
- Hold; recheck fresh weights and refusal counters next tick. Promoted decisions were skipped/refused; no order.

## Failures (honest)
- Four records show validation.result "pass" with nested validation.refused and demotedAt: XLE-trend-fast10-slow20 (OOS -0.97 < 0.5; refused 08:32:09.579Z; demotedAt 1794261521858), XOM-trend-fast15-slow20 (OOS -0.24 < 0.5; 08:32:09.620Z; 1794468977279), XOM-trend-fast10-slow40 (OOS 0.40 < 0.5, 24 < 30 trades; 08:32:09.604Z; 1794261521872), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55 < 1; 08:32:09.565Z; 1794977870840).
- Top-level demotions: [] and refusals: [] / refusalCount: 0 disagree with those nested refusals and demotions.
- ID check: the 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (AAPL pass, demotedAt null). XOM-trend-fast15-slow20 is XOM, not XLE.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
