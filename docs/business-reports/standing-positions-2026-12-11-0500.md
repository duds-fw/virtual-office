# Standing Execution-Book Patrol — 2026-12-11 05:00

Simulated capital only. No live broker connected; no real money at risk.

## Account (from business-snapshot.json)
- NAV: 905,991 IDR | Cash: 1,042,014 IDR | Gross: 136,023 IDR | Net: 136,023 IDR
- Leverage: 0.1501 | Realised P&L: -83,471 IDR | Fees paid: 10,538 IDR
- Drawdown: 9.4% (limit 25%) | Open positions: 1 | Trades today: 0/20 | Kill switch: off

## Open positions (1)

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | % NAV | Unrealised P&L (IDR) | Strategy |
|---|---|---:|---:|---:|---:|---:|---:|---|
| GLD | etfs | sell | 0.02098774909824573 | 6,481,046.25 | 136,022.57 | 15.01% | 0 | GLD-momentum-lookback30-threshold0 (promoted) |

No other positions are open. Recent fills (XOM sell, AAPL buy, IWM sell/buy, XLE sell) are closed; only the GLD short remains.

## What I would close
Nothing to close now. GLD short is the sole open position, sized at 15.01% of NAV (within 20% instrument limit), backed by a promoted strategy, unrealised P&L flat, and no limit is near binding (drawdown 9.4% vs 25%, gross 15.0% vs 100%). No market-data gaps. Close/flip only on a validated GLD momentum exit/flip signal or a risk-limit breach.

**Verdict:** Book is clean and within all limits; no action required this patrol.
