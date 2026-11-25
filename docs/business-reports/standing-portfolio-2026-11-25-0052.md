# Standing portfolio patrol — 2026-11-25 00:52

- Sources: `state/business-snapshot.json`, `state/business-market.json`; simulated book only.
- Start capital: 1,000,000 IDR. NAV: 928,144.25 IDR (-7.19%).
- Cash: 933,411.28 IDR (100.56% NAV). Gross: 282,488.57 IDR (30.44% NAV).
- Net: -5,267.03 IDR (-0.57% NAV). Realised P&L: -63,738.22 IDR.
- Fees paid: 6,919.48 IDR. Drawdown: 7.19%. Open positions: 2.

## Exposure

- Family equities: 14.93% NAV (AAPL long).
- Family ETFs: 15.50% NAV (GLD short).
- AAPL long: 138,610.77 / 928,144.25 = 14.93% NAV.
- GLD short: 143,877.80 / 928,144.25 = 15.50% NAV.
- Gross 30.44% vs 100% cap; leverage 0.30 vs 2.00 cap.

## Risk

- Integrity threat: four strategies keep `validation.result` "pass" while carrying nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.75 vs 0.5 floor), `XOM-trend-fast15-slow20` (-0.10 vs 0.5), `XOM-trend-fast10-slow40` (0.32 vs 0.5; 24 trades vs 30 floor), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 vs 1).
- Top-level `demotions: []`, `refusals: []`, `refusalCount: 0` disagree with those nested refusals; do not treat these "pass" flags as promotion evidence.
- Tightest sizing cap: GLD 15.50% vs `maxPositionPct` 20% (4.50 pp headroom); kill switch false, trades today 0.

## Opportunity (research only, not a trade)

- AAPL last 349.08 USD, ret1d +1.90%, ret20d +1.50%; promoted `AAPL-trend-fast10-slow20` records Sharpe 1.10 and OOS Sharpe 1.46 over 11 OOS trades. Research only; no trade.

## Action (inside mandate)

- Hold the two-position book and keep flagging the four mismatched validation records next tick; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
