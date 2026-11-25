# Standing portfolio patrol — 2026-11-25 06:32

Source: `state/business-snapshot.json` and `state/business-market.json` (date 2026-11-25). Simulated IDR book.

## Book

- Start capital: 1,000,000 IDR. NAV: 933,396.19 IDR (-66,603.81, -6.66% from start).
- Cash: 933,411.28 IDR; net: -15.10 IDR. Gross: 281,307.46 IDR (30.14% of NAV).
- Realised P&L: -63,738.22 IDR. Fees paid: 6,919.48 IDR. Drawdown: 6.66% (cap 25%).
- Open positions: 2. Leverage: 0.3014 (cap 2). Kill switch: off. Trades today: 0.

## Exposure — computed fresh as valueIdr / account.nav

| Family / position | Side | Units | Price (IDR) | Value (IDR) | % NAV | Unrealised (IDR) |
|---|---|---|---|---|---|---|
| Equities — AAPL-trend-fast10-slow20 | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.18 | 15.07% | -201.20 |
| ETFs — GLD-momentum-lookback30-threshold0 | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.28 | 15.07% | +4,255.09 |

- Family totals: equities 140,646.18 (15.07%), ETFs 140,661.28 (15.07%); gross 281,307.46 (30.14%).
- Per-position cap 20% and gross cap 100% both hold; no limit breach.

## One risk — strategy-state integrity

- Four records carry `validation.result: "pass"` **and** nested `validation.refused` **and** `demotedAt`:
  - `XLE-trend-fast10-slow20` — OOS Sharpe -0.97 below 0.5 floor; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20` — OOS Sharpe -0.24 below 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40` — OOS Sharpe 0.40 below 0.5, 24 trades below 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10` — Sharpe 0.55 below 1.0 floor; demotedAt 1794977870840. This is the 0.55 refusal, not `AAPL-trend-fast10-slow20` (promoted, demotedAt null).
- Caps used: Sharpe >= 1.0, OOS Sharpe >= 0.5, trades >= 30, OOS trades >= 10, drawdown <= 25%.
- Top-level `demotions: []`, `refusals: []`, `refusalCount: 0` disagree with those nested refusals and demotions. Stale "pass" verdicts could misauthorise a future position.

## One opportunity — research only, not a trade

- CL last 99.24, ret1d +1.34%, ret20d +7.67%; `CL-mean_reversion-entry1-period10` measured OOS Sharpe 4.87 on 10 trades, drawdown 9.17%, validation pass.
- CL is non-tradable: 51 sessions missing (30.7%), 115 bars, longest hole 3. No order.

## One action in mandate

- Log the four contradictory strategy records for QA reconciliation; leave both positions and all limits unchanged until records agree.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
