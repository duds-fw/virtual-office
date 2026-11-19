# Standing portfolio patrol — 2026-11-19 11:50

Sources: `state/business-snapshot.json` and `state/business-market.json` (both dated 2026-11-19).
Paper only — live trading and real capital are OFF. All amounts IDR.

## 1. Capital

| Measure | Value |
| --- | --- |
| NAV | 933,314.11 |
| Cash | 653,164.74 |
| Gross exposure | 280,149.37 (net identical — no shorts) |
| Gross % of NAV | 30.02% |
| Leverage | 0.300x (cap 2x) |
| Unrealised PnL | -737.14 |
| Realised PnL | -60,151.40 |
| Fees paid | 5,797.36 |
| Open positions | 2 (max 6) |
| Trades placed today | 0 (max 20) |

NAV is 66,685.89 below the 1,000,000 start capital; drawdown 6.67%.

## 2. Exposure

- **AAPL** — long — 140,110.24 — 15.01% of NAV — `AAPL-trend-fast10-slow20` (promoted today by quality assurance; sharpe 1.15, held-out sharpe 1.64, drawdown 12.4%).
- **IWM** — long — 140,039.13 — 15.00% of NAV — `IWM-mean_reversion-entry1-5-period10` (promoted today; sharpe 1.63, held-out sharpe 1.20, drawdown 4.4%).

Both open positions are backed by a strategy that is genuinely promoted in this snapshot, so there is no orphan position. The three orphan exits in the ledger (XOM-trend-fast30-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20) are already closed. Each live name sits at 15% of NAV against the 20% per-instrument cap.

## 3. Risk — realised bleed against the 25% drawdown ceiling

The largest number in the book is already booked: realised PnL -60,151.40 plus fees 5,797.36 = **-65,948.76**, and drawdown sits at 6.67% of the 25% `maxDrawdownPct` limit. The live book is nearly flat (unrealised -737.14 on 30.02% gross), so the loss did not come from the two positions the desk is defending — it came from closed round-trips whose strategy had lost promotion. A quarter of the permitted drawdown has been spent to hold a 30% book, and no live position can generate it back.

## 4. Opportunity — NVDA, equities

NVDA (nasdaq provider, stocks family) is down **-28.18% over 20 days** and -7.95% over 5 days at last 155.46 — the deepest 20-day decline in the market file among tradable instruments — and `NVDA-mean_reversion-entry1-period20` is already in the research menu with a near-miss record: sharpe 0.57 against a 1.0 floor, held-out sharpe -0.63 against a 0.5 floor, drawdown 18.9% against the 25% ceiling, 103 trades and 29 held-out trades. The 28% slide is fresh, unmeasured sample for that candidate.

## 5. Action

Re-measure `NVDA-mean_reversion-entry1-period20` on the 297-bar series ending 2026-11-17 and submit it to the five-criterion promotion check — and open nothing until it is promoted, which the risk engine enforces on its own.
