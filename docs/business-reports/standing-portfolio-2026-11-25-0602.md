# Standing Portfolio Patrol — 2026-11-25 06:02

Sources: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR book only.

## Book
- Start capital: 1,000,000 IDR (simulated).
- NAV 933,396.19; cash 933,411.28; gross 281,307.46; net −15.10.
- Realised P&L −63,738.22; fees paid 6,919.48; drawdown 6.66%.
- Leverage 0.30; 2 open positions; 0 trades today.

## Exposure (fresh: valueIdr / account.nav)
- Family equities: 140,646.18 IDR = 15.07% of NAV.
- Family etfs: 140,661.28 IDR = 15.07% of NAV (short).
- AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18; 15.07% of NAV; unrealised −201.20.
- GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28; 15.07% of NAV; unrealised +4,255.09.

## Risk (one)
- Tightest limit: maxPositionPct 20% cap vs 15.07% per leg (4.93pp headroom). Gross 30.14% vs 100%; leverage 0.30 vs 2; drawdown 6.66% vs 25% cap.

## Opportunity (research only, not a trade)
- XOM tradable: last 158.23, ret1d +0.85%, ret20d −12.05%. `XOM-trend-fast10-slow30` promoted: Sharpe 1.16, held-out 0.67 (floor 0.5), 35/17 trades, DD 22.7% (cap 25%). No position held.
- CL last 99.24, ret20d +7.67%, but 51 missing sessions (30.7%) and `tradable: false` — excluded; decision action `refused`.

## Action inside mandate
- Hold both legs at target; escalate the validation-ledger mismatch to QA before any new promotion. No order.

## Failures / integrity
- Four records carry `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe −0.97), `XOM-trend-fast15-slow20` (−0.24; XOM rule, not XLE), `XOM-trend-fast10-slow40` (0.40 and 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55). Floors: Sharpe 1, OOS 0.5, 30 trades.
- Top-level `demotions: []` and `refusalCount: 0` / `refusals: []` disagree with those nested refusals and demotions; the `CL-mean_reversion-entry1-period10` decision is `refused` but absent from `refusals`.
- IDs verified: `XLE-trend-fast10-slow20` is the XLE rule; `XOM-trend-fast15-slow20` is an XOM rule; the 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (prior tick mislabel corrected).

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
