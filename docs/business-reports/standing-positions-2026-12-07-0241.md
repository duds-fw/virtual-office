# Standing Positions — 2026-12-07 02:41

**Open positions: 1**

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised PnL |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.021799 | 6,385,572.37 | 6,385,572.37 | 139,200.70 | 0 |

**Action: hold — nothing to close.**

- GLD short is backed by promoted strategy `GLD-momentum-lookback30-threshold0` (promoted 2026-12-07, QA); mark equals avg entry, so unrealised PnL is zero and the position is already at target weight (-1.00). Desk decision log confirms "already at target" → skipped.
- XMRUSD position was closed via orphan-exit sell (`ord_mxbb9tmy001`, filled 2026-12-07) after `XMRUSD-mean_reversion-entry2-period30` was demoted for sub-floor Sharpe (0.93 < 1). No residual exposure.
- IWM and AAPL strategies promoted but currently signal-less ("no entry signal"); no open positions in either, no action.
- Account: NAV 910,028.72 IDR, cash 1,049,229.42, gross 139,200.70, leverage 0.153x, drawdown 9.0%. Kill switch off. No risk refusals this tick.

Nothing has changed since the prior tick beyond the XMRUSD exit already executed. No further closes recommended.