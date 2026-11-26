# Standing Compliance Report — 2026-11-26 09:12

Source: `state/business-snapshot.json` (date 2026-11-26, generatedAt 1795655529949). Capital 1,000,000 IDR.

## Orders
- 29 orders recorded, all `filled`; risk-approval `warnings: []` on every order; `refusals: []`, refusalCount 0.
- No order refused or blocked this tick.

## Risk limits (kill switch OFF)
- NAV 933,396.19 IDR; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10; leverage 0.3014x.
- Drawdown 6.66% (cap 25%) — OK. Realised PnL -63,738.22; fees 6,919.48.
- Open positions 2 (cap 6) — OK. Trades today 0 (cap 20) — OK.
- Largest position 15.07% of NAV (cap 20% per instrument) — OK.

## Open positions (both backed by promoted strategies)
- AAPL long 0.02179094 @ 6,454,342 IDR — 140,646.18 IDR (15.07%), uPnL -201.20.
- GLD short 0.02370978 @ 5,932,628 IDR — 140,661.28 IDR (15.07%), uPnL +4,255.09.

## Strategy promotion gate (refusals worth noting)
5 candidates refused promotion by quality_assurance this tick; all remain `research` and back no open position:
- `XLE-trend-fast10-slow20` — OOS Sharpe -0.97 < 0.5.
- `XOM-trend-fast15-slow20` — OOS Sharpe -0.24 < 0.5.
- `XOM-trend-fast10-slow40` — OOS Sharpe 0.40 < 0.5; 24 trades < 30.
- `JPM-mean_reversion-entry1-5-period10` — Sharpe 0.55 < 1.
- `CL-mean_reversion-entry1-period10` — 9 OOS trades < 10 (demoted).

Promoted (6): `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`, `GLD-momentum-lookback30-threshold0-02`. Prior orphan exits (IWM, XOM, GLD, NVDA) already closed and not in the book.

## Verdict
No order or risk-limit breach; compliance clear. 5 strategy promotions refused this tick, none affecting live positions. File: /home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0912.md