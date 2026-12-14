# Standing compliance patrol (2026-12-14 11:42 UTC)

Scope: routine compliance patrol between scheduled intakes. Source: `/home/stocks/state/business-snapshot.json`. Simulated only.

## Orders / refusals worth noting
- Orders in snapshot: 30 total; refusals: 0. No refusals recorded.
- Recent orders (last 5): XOM buy filled (trend target weight, 2026-12-14 window); GLD buy filled (orphan exit: strategy "GLD-momentum-lookback30-threshold0" not promoted at time); NVDA sell filled (orphan exit: "NVDA-mean_reversion-entry1-period20" not promoted); AAPL buy+sell filled (trend target weight change/sign). All show filled status with recorded reasons.
- No refused order, no unexplained order, no limit-breach order observed in snapshot.

## Boundaries (mandate)
- Live trading: OFF (no live broker/real-money execution indicated; simulated desk only).
- Real capital: OFF (simulated 1,000,000 IDR book).
- External publishing: OFF (no publishing action in snapshot).
- Snapshot shows no contradicting indicator.

## Risk/limit indicators
- Kill switch: off. Drawdown 9.1% (<25%). Gross 75.27% (<100%). Trades today 0 (<20). Open positions 5 (<6). Day loss within limit.

One-line: **CLEAR** — no refusals, no boundary violations, no limit breaches observed; orphan exits were recorded with reasons.
