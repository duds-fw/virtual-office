# Standing portfolio patrol — 2026-11-25 01:32

Read-only patrol of `state/business-snapshot.json` and `state/business-market.json`. Simulated IDR book; no live capital.

## Book
- Start capital: 1,000,000 simulated IDR.
- NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03 IDR.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 7.19% (cap 25%).
- Leverage 0.30x (cap 2x); 2 open positions (cap 6); 0 trades today (cap 20).

## Exposure (valueIdr / account.nav)
- Equities: AAPL long 138,610.77 = 14.93% of NAV — `AAPL-trend-fast10-slow20` (promoted).
- ETFs: GLD short 143,877.80 = 15.50% of NAV — `GLD-momentum-lookback30-threshold0` (promoted).
- Gross 30.44% of NAV; net -0.57% (short-tilted); cash 100.57% of NAV from short proceeds.

## Risk — one: validation ledger integrity
- Four records carry `validation.result: "pass"` while also carrying nested `validation.refused` (2026-11-25T01:32:09Z) and a `demotedAt`:
  - `XLE-trend-fast10-slow20` (XLE/etfs): refused OOS Sharpe -0.75 vs 0.5 floor.
  - `XOM-trend-fast15-slow20` (XOM/equities, not an XLE rule): refused OOS Sharpe -0.10 vs 0.5.
  - `XOM-trend-fast10-slow40` (XOM/equities): refused OOS Sharpe 0.32 vs 0.5 and 24 trades vs 30.
  - `JPM-mean_reversion-entry1-5-period10` (JPM/equities): refused Sharpe 0.55 vs 1.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those refusals and with 10 records holding non-null `demotedAt` in the same file.
- Tightest live limit: GLD short 15.50% of NAV against `maxPositionPct` 20% (77.5% of cap, 4.50 pp headroom); AAPL 14.93% against the same cap.

## Opportunity — research only, not a trade
- Broad 1-day equity bounce on 2026-11-23: QQQ +7.00%, SPY +4.71%, XLK +8.97%; 20-day returns still -8.59%, -5.63%, -12.85%. Held AAPL +1.90% 1d, +1.50% 20d. No order implied.

## Action inside mandate
- Keep both positions and all decisions at "skipped"; place no orders, and report the four stale-pass records for desk reconciliation next tick.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
