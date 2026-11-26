# Open Positions Report – 2026-11-26

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795651929907). Account: NAV 933,396.19 IDR, cash 933,411.28 IDR, gross 281,307.46 IDR, net -15.10 IDR, leverage 0.3014, realized PnL -63,738.22 IDR, fees paid 6,919.48 IDR, drawdown 6.66%, open positions 2.

## Open positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.18 | -201.20 |
| GLD | etfs | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.28 | +4,255.09 |

Total unrealised PnL: +4,053.89 IDR.

## AAPL — long (buy, 0.02179094 units)

- Why open: trend-following entry on `AAPL-trend-fast10-slow20` — last fill `ord_mwd8hwod005` bought 0.02179093985297899 units @ 6,463,575.25 IDR (reason "AAPL-trend-fast10-slow20: target weight 1.00"). Replaced the prior AAPL long that was closed when the signal changed sign (`ord_mwd8hwme003`, sell 0.02280383 units).
- Promoted strategy: `AAPL-trend-fast10-slow20` (equities, trend, fast 10 / slow 20) — status promoted, promotedBy quality_assurance, promotedAt 1795651929583. Validation pass (Sharpe 1.16, held-out 1.67, 40 trades, 11 held-out, drawdown 12.4%).
- Unrealised result: -201.20 IDR (mark 6,454,342.03 vs entry 6,463,575.25 IDR).
- Close triggers: fast 10-bar MA crosses below slow 20-bar (target weight changes sign); strategy demotion/orphan exit; risk kill switch or drawdown limit (25%) breach; manual override.

## GLD — short (sell, 0.02370978 units)

- Why open: momentum short on `GLD-momentum-lookback30-threshold0` — last fills `ord_mwokutrj005` (sell 0.022847996072243058 @ 6,120,721.98 IDR, target weight -1.00) plus top-up `ord_mwu2xtwj001` (sell 0.0008617789350357057 @ 5,883,337.14 IDR). Position now 0.023709775007278763 units.
- Promoted strategy: `GLD-momentum-lookback30-threshold0` (etfs, momentum, lookback 30, threshold 0) — status promoted, promotedBy out-of-sample-validation, promotedAt 1795154863611. Validation pass (Sharpe 1.45, held-out 1.30, 96 trades, 25 held-out, drawdown 13.9%).
- Unrealised result: +4,255.09 IDR (mark 5,932,628.05 IDR on a short entered higher).
- Close triggers: 30-bar momentum crosses back above threshold (target weight changes sign); strategy demotion/orphan exit; risk kill switch or drawdown limit (25%) breach; manual override.

## Findings

1. Both open positions have a promoted strategy behind them — no orphan positions currently.
2. GLD has two promoted strategies targeting the same symbol (`GLD-momentum-lookback30-threshold0` and `GLD-momentum-lookback30-threshold0-02`). Only `threshold0` has attributed fills; `threshold0-02` (promoted 1795651929621) reports "already at target" with no fills of its own, so both claim the same short. Net exposure is unchanged but attribution and PnL ownership are ambiguous; reconcile before the next rebalance.
3. Realized PnL to date is -63,738.22 IDR against fees of 6,919.48 IDR; the two open positions carry only +4,053.89 IDR unrealised, so the book remains net negative.

File: /home/stocks/virtual-office/docs/business-reports/positions-2026-11-26.md