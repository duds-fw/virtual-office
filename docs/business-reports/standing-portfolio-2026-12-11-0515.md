# Standing Portfolio Patrol — 2026-12-11 05:15

Scope: routine portfolio patrol (business-snapshot.json, business-market.json). Simulated capital only.

## Capital & exposure
- Capital: 1,000,000 IDR (simulated). NAV 905,991 IDR | Cash 1,042,014 IDR | Gross 136,023 IDR (15.0% of NAV) | Net 136,023 IDR | Leverage 0.15x.
- P&L: realised -83,471 IDR, fees 10,538 IDR, drawdown 9.4% (limit 25%). Trades today 0/20. Kill switch off.
- Position: 1 open — GLD (etfs) short 0.02098774909824573 @ 6,481,046.25 IDR, value 136,023 IDR (15.01% NAV), unrealised 0 IDR, backed by promoted GLD-momentum-lookback30-threshold0.
- Market: 2026-12-11, 29 instruments, gaps none; 4 promoted strategies all skipped (GLD at target; IWM/AAPL/XMRUSD no entry signal).

## One risk
- XMRUSD mean-reversion (promoted) carries max drawdown 23.58% (nearest to 25% promotion/guardrail ceiling), so any future XMRUSD entry would concentrate tail-risk near the limit.

## One opportunity
- IWM 10-bar mean reversion 1.5 sigma is the strongest promoted candidate (Sharpe 1.50, OOS 0.74, MDD 4.37%, 70 trades) and is currently flat/no signal — a clean diversifier if a validated entry appears.

## One action
- Hold the GLD short per strategy; do not open new risk until a promoted strategy emits an entry signal and the deterministic risk engine approves the order.
