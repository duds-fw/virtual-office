# Position & Portfolio Review — 2026-11-13 (trader)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 2026-11-13).
Account: NAV 938,406.05 IDR · cash 803,950.41 · gross 417,257.59 · leverage 0.44 · realized PnL −36,895.63 · drawdown 6.16% · 3 open positions.

Promoted strategies per file: IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20.

## Open positions

### 1. NVDA — long (buy)
- Size: 0.04275769 units, value 135,009.24 IDR (14.4% of NAV). Unrealised PnL: **−22,760.52 IDR (−16.9%)**.
- Why open: opened via orders (e.g. ord_mw4fm4wv009) with reason `NVDA-mean_reversion-entry1-period20: target weight 1.00`.
- Strategy behind it: **NONE.** NVDA-mean_reversion-entry1-period20 is `status: research` in the file (sharpe 0.5747, out-of-sample sharpe −0.6337) — the desk's demoted strategy. No promoted strategy covers NVDA.
- Finding: the risk engine refuses to open a position without a promoted strategy, so this position should not exist. It is being carried as a legacy of orders placed before demotion.
- Close trigger: demotion already met — this is the trigger. Closing frees ~135,009 IDR notional and stops the draw.

### 2. GLD — short (sell)
- Size: 0.02130507 units, value 141,400.98 IDR (15.1% of NAV). Unrealised PnL: **+2,469.39 IDR**.
- Why open: opened via ord_mw2yqwl6007 (and later re-entries) with reason `GLD-momentum-lookback30-threshold0: target weight −1.00`.
- Strategy behind it: **NONE.** GLD-momentum-lookback30-threshold0 is `status: research` (sharpe 1.1569, out-of-sample sharpe −0.6596). No promoted strategy covers GLD.
- Finding: same defect class as NVDA — a research-status strategy holding a live position. Smaller because it is in profit, but the OOS sharpe is negative and the desk has not promoted it.
- Close trigger: no promoted strategy backing it. Closing frees ~141,401 IDR notional and realises +2,469 IDR.

### 3. AAPL — long (buy)
- Size: 0.02179094 units, value 140,847.38 IDR (15.0% of NAV). Unrealised PnL: 0 (position opened 2026-11-13 via ord_mwd8hwod005 after a sign-flip close, ord_mwd8hwme003; risk-approved, 0 warnings).
- Why open: `AAPL-trend-fast10-slow20: target weight 1.00`.
- Strategy behind it: AAPL-trend-fast10-slow20 — `status: promoted` (sharpe 1.2088, OOS 1.2369, hit rate 0.75, profit factor 11.25). Legitimate.
- Close trigger: only on the strategy's own signal (target weight change/sign flip), per the file's order history pattern.

## Note on promoted strategies without positions
IWM-mean_reversion-entry1-5-period10 and JPM-mean_reversion-entry1-5-period10 are promoted but hold **no open positions** — their target weights are currently flat. Not a defect; the strategies are simply not signalling a entry at today's prices.

## Recommendations (per position)
| Position | Recommendation | Rationale |
|---|---|---|
| NVDA long | **CLOSE** | No promoted strategy behind it; strategy demoted (sharpe 0.57 / OOS −0.63); unrealised −22,760 IDR and bleeding. |
| GLD short | **CLOSE** | No promoted strategy behind it; strategy in research (OOS sharpe −0.66); realises +2,469 IDR and frees notional. |
| AAPL long | **HOLD** | Backed by a promoted strategy; position opened today per its signal; managed by the strategy itself. |

Desk action implied: after closing NVDA and GLD, gross exposure drops from ~417k to ~141k IDR, cash rises to ~1.08M IDR, and every remaining position is backed by a promoted strategy — the state the risk engine's rule implies should always hold.

---
*Simulated-trading research office. Facts only from the snapshot file. Not a licensed broker; no investment advice.*
