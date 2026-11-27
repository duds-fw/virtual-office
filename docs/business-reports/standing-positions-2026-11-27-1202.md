# Standing execution-book patrol — 2026-11-27 12:02

Simulated book; no real money. Source: `/home/stocks/state/business-snapshot.json` (NAV 933129.8688008938 IDR; 2 open positions). Share of NAV is value ÷ NAV using figures in that file.

| Symbol | Side | Units | Value (IDR) | Unrealised P&L (IDR) | Share of NAV |
|---|---|---:|---:|---:|---:|
| AAPL | buy | 0.02179093985297899 | 142113.81510858733 | +1266.4356006336873 | 15.23% |
| GLD | sell | 0.023709775007278763 | 142395.22901711328 | +2521.138756183727 | 15.26% |

**AAPL** — promoted strategy `AAPL-trend-fast10-slow20` (promotedAt 1795752129685). Verdict: **no change — hold**; desk decision on record is "skipped: already at target".

**GLD (short)** — promoted strategy `GLD-momentum-lookback30-threshold0` (promotedAt 1795752129736); it backs the latest GLD sell order `ord_mwu2xtwj001`. A second promoted variant, `GLD-momentum-lookback30-threshold0-02`, was also "skipped: already at target". Verdict: **no change — hold**.

No risk-opening order is proposed without a promoted strategy; risk-reducing exits are never blocked.

On record: orphan/forced exits for IWM, XOM, NVDA and GLD while their strategies were unpromoted; promotion refusals timestamped 2026-11-27T04:02:09Z (for example, XOM-trend-fast10-slow30: out-of-sample Sharpe 0.31 below 0.5, with demotion "promotion refused"). The snapshot's `refusals` array is empty and `refusalCount` is 0; `risk.killSwitch` is false.
