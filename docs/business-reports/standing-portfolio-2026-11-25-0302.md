# Standing portfolio patrol - 2026-11-25 03:02

Source: `state/business-snapshot.json`, `state/business-market.json` (simulated IDR book).

## Account
- Start capital: 1,000,000 IDR; NAV 928,144.25 (-7.19% from start).
- Cash 933,411.28; gross 282,488.57 (30.44% NAV); net -5,267.03 (-0.57% NAV).
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 7.19% (cap 25%).
- Leverage 0.30 (cap 2); 2 open positions (cap 6); trades today 0 (cap 20); kill switch off.

## Exposure by family
- Equities: 138,610.77 IDR, 14.93% NAV (AAPL long).
- ETFs: 143,877.80 IDR, 15.50% NAV (GLD short).
- Gross 30.44% NAV, net -0.57% NAV.

## Open positions (% NAV = valueIdr / account.nav)
- AAPL `AAPL-trend-fast10-slow20` buy 0.02179094 @ 6,360,935.76: 138,610.77 IDR, 14.93%; unrealised -2,236.61.
- GLD `GLD-momentum-lookback30-threshold0` sell 0.02370978 @ 6,068,290.44: 143,877.80 IDR, 15.50% (short); unrealised +1,038.57.

## Risk - validation-state integrity
- Four `validation.result: "pass"` records also carry `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (-0.75 OOS), `XOM-trend-fast15-slow20` (-0.10 OOS; equities/XOM, not XLE), `XOM-trend-fast10-slow40` (0.32 OOS; 24<30 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55<1). Refusals stamped 2026-11-25T03:02:09Z.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records.
- Data failures: CL 30.9% sessions missing (51/114) -> refused; NVDA +31.48% 1d > 30% stock cap -> untradable; GC no cached series.
- Caps otherwise intact: position 15.50% vs 20%; gross 30.44% vs 100%; drawdown 7.19% vs 25%.

## Opportunity - research only, not a trade
- `JPM-mean_reversion-entry1-period30`: OOS Sharpe 1.8632 on 17 trades; maxDD 8.88% vs 25% cap; full Sharpe 0.8949 < 1, so validation is `fail`. Research only, not a trade.

## Action inside mandate
- Hold the two positions; ask desk to reconcile the four contradictory validation records before any promotion. No order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
