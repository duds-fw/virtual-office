# Standing portfolio patrol — 2026-11-25 23:52

Source: `state/business-snapshot.json`, `state/business-market.json` (read-only). Simulated IDR book.

## Book
- Start capital: 1,000,000 IDR; NAV 928,144.25 IDR (-7.19% from start).
- Cash 933,411.28; gross 282,488.57 (30.44% NAV); net -5,267.03 IDR.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% (cap 25.00%).
- 2 open positions; leverage 0.3044 (cap 2.00); trades today 0 (cap 20); kill switch off.

## Exposure
- Family `equities`: 14.93% NAV. Family `etfs`: 15.50% NAV.
- AAPL buy 0.02179094 @ 6,360,935.76 = 138,610.77 IDR → 14.93% NAV (unrealised -2,236.61).
- GLD sell 0.02370978 @ 6,068,290.44 = 143,877.80 IDR → 15.50% NAV (unrealised +1,038.57).

## Risk (one)
- Integrity threat: 4 of 16 strategies (25.00%) have `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`, yet top-level `demotions: []` and `refusalCount: 0` disagree. XLE-trend-fast10-slow20 pass note cites OOS Sharpe 2.257, but nested refusal says -0.75 below the 0.5 floor; XOM-trend-fast15-slow20 says -0.10 below 0.5; XOM-trend-fast10-slow40 says 0.32 below 0.5 and 24 trades below the 30 floor; JPM-mean_reversion-entry1-5-period10 says Sharpe 0.55 below the 1.0 floor. Promotion-based sizing is unreliable until reconciled.

## Opportunity (research only, no trade)
- XMRUSD-mean_reversion-entry2-period30: 722 bars, Sharpe 1.07, OOS Sharpe 1.44, 81 trades / 29 OOS, max DD 23.6% under the 25% ceiling; decision "skipped: no entry signal". Research only; not a trade.

## Action
- Keep the two positions at target and add no exposure; escalate the four pass/refused/demotedAt records for reconciliation before any promotion-based sizing. No order placed.

## Failures reported honestly
- `CL-mean_reversion-entry1-period10` is promoted but its decision is refused: 51 missing sessions, 30.9% of expected sessions, market `tradable: false`, while `refusals: []` and `refusalCount: 0`.
- NVDA `tradable: false`: 31.48% move on 2026-11-23 exceeds the 30.0% stocks cap; no NVDA position.
- `XOM-trend-fast15-slow20` is an XOM equities research rule, not an XLE rule; AAPL is 14.93% NAV, not 14.94%.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
