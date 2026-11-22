# Standing portfolio patrol — 2026-11-23 02:25

The Virtual Stockbroker Company is a simulated research and trading organisation. Every figure below is simulated paper capital in IDR, read from `state/business-snapshot.json` and `state/business-market.json` dated 2026-11-23. Nothing here is live trading, real capital, or a client position.

## 1. Capital

| Measure | Value |
| --- | --- |
| Simulated capital (start) | IDR 1,000,000 |
| NAV | IDR 929,954.26 |
| Cash | IDR 928,351.29 (99.83% of NAV) |
| Gross exposure | IDR 271,052.81 |
| Gross as % of NAV | 29.15% |
| Leverage | 0.29 (ceiling 2.0) |
| Net exposure | IDR 1,602.98 (0.17% of NAV) |
| Realised P&L | −IDR 63,738.22 |
| Fees paid | IDR 6,909.34 |
| Drawdown | 7.00% against the 25% ceiling |

NAV is IDR 70,045.74 below the IDR 1,000,000 start. Realised P&L is 91.0% of that loss and fees a further 9.9%; the two open positions mark +IDR 601.83 in total (AAPL −4,519.48, GLD +5,121.31), so the damage is booked, not marked. Drawdown leaves IDR 179,954.26 of NAV before the 25% ceiling binds, which is 18.00pp of headroom. Leverage and gross-%-of-NAV are the same figure (0.291) because the book carries no borrowing: NAV = cash + net exposure, and the short GLD funds the long AAPL.

## 2. Exposure

| Symbol | Family | Side | Units | Market value (IDR) | % of NAV | Backing strategy | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AAPL | equities | buy | 0.021790940 | 136,327.90 | 14.66% | AAPL-trend-fast10-slow20 | promoted (quality_assurance, 2026-11-23) |
| GLD | etfs | sell | 0.022847996 | 134,724.92 | 14.49% | GLD-momentum-lookback30-threshold0 | promoted (out-of-sample-validation, 2026-11-20) |

Total by family: equities IDR 136,327.90 (14.66% of NAV); etfs IDR 134,724.92 (14.49%); indices IDR 0; fx IDR 0; digital assets IDR 0; futures IDR 0. Total gross IDR 271,052.81 (29.15% of NAV). AAPL alone is 50.3% of gross.

Data verdicts for the two held instruments: both `tradable: true` with no reasons, 300 bars each through 2026-11-20, three days old at snapshot time. The 20% per-instrument cap is IDR 185,990.85 — headroom of IDR 49,662.96 on AAPL and IDR 51,265.94 on GLD.

## 3. Risk — AAPL single-name concentration

The book is inside every limit: gross 29.15% of 100%, leverage 0.29 of 2.0, drawdown 7.00% of 25%, two of six open positions, zero of twenty trades today, kill switch off. A daily-loss percentage is not in the snapshot. The measure closest to its limit is the per-instrument cap, and AAPL is the tightest: IDR 136,327.90 is 14.66% of NAV, 73% of the 20% cap consumed. Three facts make that the material risk rather than a number to note. AAPL is the only position carrying a loss (−IDR 4,519.48 unrealised). Its strategy was promoted today on the thinnest evidence in the book — 11 out-of-sample trades against a 10-trade floor, measured drawdown 12.37%. And it is the single largest name in a book whose realised losses already account for 91% of total drawdown, with 4 of the 27 recorded orders being forced orphan exits after a backing strategy lost promotion.

## 4. Opportunity — the third promoted strategy is unexercised

XOM-trend-fast10-slow30 is promoted (quality_assurance, 2026-11-23; validation pass: sharpe 1.16, held-out sharpe 0.70, 35 trades, 16 held-out trades) and holds no position — the desk's decision is "skipped, no entry signal". XOM's data verdict is clean: tradable, no reasons, 300 bars, 20-day return −12.67% against AAPL's −1.49%. XOM has the full IDR 185,990.85 instrument cap free; at the desk's own 15%-of-NAV convention (IDR 139,493.14) gross would reach IDR 410,545.95, or 44.15% of NAV, net exposure 15.17%, three of six positions — all inside limits. Two caveats from the same file: the strategy's measured drawdown is 22.66% against its 25% ceiling, and its in-sample hit rate (15.8%, 3 of 19) against a 93.8% out-of-sample hit rate (15 of 16) is an odd split worth a look before sizing. The futures family is not an alternative route to add exposure: CL is marked not tradable (30.2% of expected sessions missing) and GC has no cached series.

## 5. Action

The desk should open an XOM long of 15% of NAV (IDR 139,493.14) the moment XOM-trend-fast10-slow30's 10/30 crossover fires, because it is the only promoted strategy without a position and it cuts AAPL from 50.3% to 33.2% of gross while gross stays at 44.15% of NAV; this action would be wrong if the strategy's next re-measurement puts out-of-sample Sharpe below 0.5 or measured drawdown above 25%, in which case XOM stays unexercised.
