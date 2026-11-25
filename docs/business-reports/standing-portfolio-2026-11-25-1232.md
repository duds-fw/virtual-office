# Standing portfolio patrol — 2026-11-25 12:32

Source: `state/business-snapshot.json`, `state/business-market.json` (both dated 2026-11-25). Simulated IDR only.

## Book

- Start capital: 1,000,000 IDR. NAV: 933,396.19; cash: 933,411.28.
- Gross: 281,307.46 (30.14% NAV); net: -15.10; leverage: 0.30.
- Realised P&L: -63,738.22; fees paid: 6,919.48; drawdown: 6.66%.
- Open positions: 2. Family exposure: equities 15.07% NAV; ETFs 15.07% NAV.

## Open positions (% NAV = valueIdr / account.nav, fresh)

- AAPL buy, 0.021790939853 units @ 6,454,342.03: value 140,646.18 = **15.07%**; unrealised -201.20.
- GLD sell, 0.023709775007 units @ 5,932,628.05: value 140,661.28 = **15.07%**; unrealised +4,255.09.

## Risk — one

- Integrity threat: `validation.result` = "pass" while `validation.refused` and `demotedAt` coexist on four records:
  `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 vs floor 1);
  `XOM-trend-fast15-slow20` (OOS Sharpe -0.24 vs floor 0.5);
  `XLE-trend-fast10-slow20` (OOS Sharpe -0.97 vs floor 0.5);
  `XOM-trend-fast10-slow40` (OOS Sharpe 0.40 vs 0.5; 24 trades vs floor 30).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those nested refusals.
- Live risk caps unchanged and not breached: position 20% (observed 15.07%), gross 100% (30.14%), leverage 2 (0.30), drawdown 25% (6.66%), daily loss 5%, open positions 6, daily trades 20, min notional 5,000, order notional 20%.

## Opportunity — research only, not a trade

- GLD 20-day -12.58%, 5-day -7.67%, 1-day -2.27%; existing short is +4,255.09. Promote-listed `GLD-momentum-lookback30-threshold0` targets -1.00 weight; this is a measured move, not an order.
- CL 20-day +7.67% (last 99.24) is **not eligible**: CL is non-tradable, 51 sessions missing (30.7%). Research note only.

## Action inside mandate

- Hold both positions; no order. Promoted strategies reported "already at target" or "no entry signal"; CL was refused for data integrity.
- Desk follow-up: reconcile the four stale pass/refused records against `demotions`/`refusalCount` before using them for sizing.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
