# Standing Portfolio Report — 2026-11-13

Simulated-trading research office; live trading is OFF. Not a licensed broker or adviser.

## Capital and exposure (from business-snapshot.json)

- NAV: 938,406.05 IDR (start capital 1,000,000 IDR; realized PnL -36,895.63; fees paid 4,407.20)
- Cash: 803,950.41 IDR (~85.7% of NAV)
- Gross exposure: 417,257.59 IDR (~44.5% of NAV, leverage 0.44 vs limit 2.0)
- Net exposure: 134,455.64 IDR
- Open positions: 3 of 6 cap (NVDA long, AAPL long, GLD short); largest is ~15.0% of NAV vs 20% per-position cap
- Drawdown: 6.16% vs 25% limit; kill switch off; 0 trades today
- Data integrity (business-market.json): 25 of 26 instruments tradable; only CL is non-tradable (30.7% of expected sessions missing, provider alphavantage). All other symbols have empty `reasons`.

## Risk I see

The NVDA long (~135,009 IDR, unrealized -22,760.52 — the account's main loser) is held by NVDA-mean_reversion-entry1-period20, a strategy the desk demoted on re-measurement: sharpe 0.57 (floor 1) and out-of-sample sharpe -0.63 (floor 0.5). The market file corroborates deterioration: NVDA ret5d -13.2%, ret20d -21.5%. A failed-strategy position is still being carried.

## Opportunity I see

IWM-mean_reversion-entry1-5-period10 was promoted today (sharpe 1.66, held-out sharpe 1.24 over 22 held-out trades, drawdown 4.4% — all five criteria clear), and the desk has capacity to act: 3 open position slots free and ~85% cash. JPM-mean_reversion-entry1-5-period10 is also promoted (sharpe 1.01, held-out 1.24–1.66 per thesis/validation notes).

## Recommended action

Close or review the NVDA position under its demoted strategy, then deploy the freed slot into the newly promoted IWM mean-reversion candidate within the standing limits (≤15% of NAV per order, ≤6 open positions). If NVDA's thesis is claimed to have independent merit, record it before the trade, not after.

## Caveats

- The snapshot contains no separate desk-decision log field; desk decisions here are read from the `orders[].reason`, `source`, and `strategies[].validation/promotion` fields.
- Recent desk churn is heavy: 6 strategies were demoted on the last re-measurement pass (XLE 10/20, XOM 10/30, XOM 15/20, GLD momentum, NVDA MR, JPM MR 30), leaving only IWM and JPM 10-bar candidates promoted.
