# Standing Compliance Report — 2026-11-26 08:32

Sources: `state/business-snapshot.json` (generatedAt 1795653129951), `state/business-market.json` (not re-read), `risk` block of snapshot.

## Kill switch

**OFF** — `risk.killSwitch = false`; no kill-switch file in `/home/stocks/state`.

## Book (exact)

- NAV 933,396.19 IDR; cash 933,411.28 (100.00% of NAV); gross 281,307.46 (30.14%); net −15.10; leverage 0.3014x.
- Realised PnL −63,738.22; fees paid 6,919.48; drawdown 6.66%; open positions 2; trades today 0; capital 1,000,000.00 IDR.

## Positions

| Symbol | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179094 | 6,454,342.03 | 140,646.18 | −201.20 |
| GLD | sell | 0.02370978 | 5,932,628.05 | 140,661.28 | +4,255.09 |

## Orders and refusals

- Orders: 28, all `filled`; fills: 28.
- Risk approvals: 0 warnings across all 28 orders.
- Order-level refusals: 0 (`refusals: []`, `refusalCount: 0`).
- Smallest order notional 5,070.14 IDR (floor 5,000); largest 152,374.02 IDR (cap 20% of NAV).

## Hard-limit checks

| Limit | Cap | Measured | Status |
|---|---|---|---|
| Single instrument | 20% | AAPL 15.07%, GLD 15.07% | OK |
| Gross exposure | 100% | 30.14% | OK |
| Leverage | 2.00x | 0.3014x | OK |
| Drawdown | 25% | 6.66% | OK |
| Daily loss | 5% | not measurable (tradesToday 0, no session-open NAV) | Not assessed |
| Open positions | 6 | 2 | OK |
| Daily trades | 20 | 0 | OK |
| Kill switch | engaged | off | OK |

## Strategy promotion control

- Promoted (6): `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`, `GLD-momentum-lookback30-threshold0-02`, `AAPL-trend-fast10-slow20`.
- Demoted (1): `CL-mean_reversion-entry1-period10` — 9 out-of-sample trades < 10.
- Promotion refusals recorded: `XLE-trend-fast10-slow20` (OOS Sharpe −0.97), `XOM-trend-fast10-slow40` (OOS 0.40, 24 trades), `XOM-trend-fast15-slow20` (OOS −0.24), `NVDA-mean_reversion-entry1-period20` (Sharpe 0.57, OOS −0.63), `XOM-trend-fast30-slow40` (OOS 0.21), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55), `CL-mean_reversion-entry1-period10` (9 OOS trades), `AUDUSD-momentum-lookback30-threshold0` (Sharpe 0.868).

## Verdict

Clear: no order refusals, no measurable limit breach, kill switch off. Research-only candidates and the one demotion above may not open new risk; reductions remain permitted.

/home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0832.md
