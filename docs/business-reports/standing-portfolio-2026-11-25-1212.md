# Standing portfolio patrol — 2026-11-25 12:12

Read-only snapshot (generatedAt 1795608729941); market data through 2026-11-24. Simulated book only.

## Book
- Start capital: 1,000,000 IDR simulated. NAV 933,396.19; cash 933,411.28 (short-sale proceeds put cash above NAV).
- Gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.3014.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66%.
- Exposure by family: equities +140,646.18 long (15.07% NAV); ETFs -140,661.28 short (15.07% NAV). Combined gross 30.14% NAV.
- AAPL buy 0.02179094 @ 6,454,342.03: value 140,646.18 / NAV = 15.07%; unrealised P&L -201.20.
- GLD sell 0.02370978 @ 5,932,628.05: value 140,661.28 / NAV = 15.07%; unrealised P&L +4,255.09.
- Last fill: GLD sell 0.00086178 @ 5,883,337.14, notional 5,070.14, backed by GLD-momentum-lookback30-threshold0.

## Risk — record integrity (one risk)
- Four of 16 strategies have `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20 (OOS Sharpe -0.97), XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40 OOS Sharpe, 24 trades), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55).
- Refusals are timestamped 2026-11-25T12:12:09.642Z–12:12:09.695Z, yet top-level `refusals: []`, `refusalCount: 0` and `demotions: []` disagree with those four records. The 0.55-Sharpe refusal is JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20; XOM-trend-fast15-slow20 is XOM, not XLE.
- Numeric limits were not breached: position 15.07% vs unchanged 20% cap, gross 30.14% vs 100%, leverage 0.3014 vs 2, drawdown 6.66% vs 25%, open positions 2 vs 6, trades today 0 vs 20, kill switch off.

## Opportunity — research only, not a trade
- CL-mean_reversion-entry1-5-period10 is research with validation fail: Sharpe 2.36, OOS Sharpe 2.55 on 5 trades, max drawdown 1.85%; CL ret20d +7.67%, ret1d +1.34%. CL is non-tradable: 51 of expected sessions missing (30.7%). Research note only; no entry.

## Action inside mandate
- Report the four pass/refused contradictions for desk QA reconciliation; keep both positions and place no order (risk killSwitch false, tradesToday 0).

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
