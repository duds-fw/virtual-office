# Standing portfolio patrol — 2026-11-25 05:12

Simulated book only. Sources: `state/business-snapshot.json` (generatedAt 1795583529853), `state/business-market.json` (1795583529833).

## Book
- Start capital 1,000,000 IDR (simulated IDR).
- NAV 933,396.19 IDR; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10; leverage 0.30x.
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66%; 2 open positions; 0 trades today.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL 140,646.18 IDR = 15.07% NAV (buy 0.02179094 units @ 6,454,342.03; unrealised -201.20).
- ETFs: GLD 140,661.28 IDR = 15.07% NAV (sell 0.02370978 units @ 5,932,628.05; unrealised +4,255.09).

## Risk
- Biggest integrity threat: `CL-mean_reversion-entry1-period10` is promoted with validation "pass" (OOS Sharpe 4.87 on 10 trades), but CL is non-tradable: 51 missing sessions (30.7% of expected), 115 bars; desk decision "refused". NVDA also non-tradable: 31.5% move on 2026-11-23 vs 30.0% cap.
- Tightest live limit: maxPositionPct 20% vs 15.07% per position (4.93 pp headroom); drawdown 6.66% vs 25% cap.

## Opportunity — research only, not a trade
- `XOM-trend-fast10-slow30` promoted; measured Sharpe 1.16, OOS Sharpe 0.67 on 17 OOS trades. XOM last 158.23, ret1d +0.85%, ret20d -12.05%; decision "no entry signal" — watch only.
- `CL-mean_reversion-entry1-5-period10` (Sharpe 2.36, OOS 2.55 on 5 trades, validation fail) stays research only; CL is non-tradable, no order.

## Action inside mandate
- Hold AAPL and GLD at current targets (both decisions "already at target"); keep idle cash, no new entries without a signal, no CL or NVDA orders.

## Failures and record integrity
- Four records show `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97 < 0.5), `XOM-trend-fast15-slow20` (OOS -0.24 < 0.5; XOM rule, not XLE), `XOM-trend-fast10-slow40` (OOS 0.40 < 0.5, 24 < 30 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 < 1).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those four nested refusals (2026-11-25T05:12:09Z) and with 10 strategies carrying `demotedAt`. Treat these pass records as stale until re-measured.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
