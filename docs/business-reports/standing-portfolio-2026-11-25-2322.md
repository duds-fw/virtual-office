# Standing portfolio patrol — 2026-11-25 23:22

Start 1,000,000 simulated IDR. NAV 928,144.25; cash 933,411.28 (100.57% NAV); gross 282,488.57 (30.44%); net -5,267.03 (-0.57%); realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% vs 25% cap. Open positions 2/6; trades today 0/20.

## Exposure (valueIdr / NAV, two decimals)
- Equities: AAPL buy 0.02179094 @ 6,360,935.76 = 138,610.77 → 14.93% NAV; unrealised -2,236.61.
- ETFs: GLD sell 0.02370978 @ 6,068,290.44 = 143,877.80 → 15.50% NAV; unrealised +1,038.57.
- Futures/crypto/xmr: 0.00%. Cash: 100.57%. Family totals: equities 14.93%, ETFs 15.50% short; gross 30.44% vs 100% cap, net -0.57%.

## Risk — validation integrity
- Tightest live limit: GLD 15.50% vs 20% maxPositionPct (4.50 pp headroom); leverage 0.30 vs 2 cap.
- Four `validation.result: "pass"` records carry nested `validation.refused` + `demotedAt`, status `research`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.75 < 0.5 floor; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.10 < 0.5; demotedAt 1794468977279. XOM equities, not XLE.
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.32 < 0.5, 24 trades < 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level `demotions: []` / `refusalCount: 0` disagree with those records.
- `CL-mean_reversion-entry1-period10`: refused on 30.9% missing sessions (51/114 bars); not tradable.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30` promoted: return 100.99%, Sharpe 1.07/1 floor, OOS Sharpe 1.44/0.5, 81/29 trades vs 30/10 floors, maxDD 23.6%/25% cap.
- XMRUSD last 486.36, ret1d -1.49%, ret20d -22.78%; decision "skipped — no entry signal". Research only, not a trade.

## Action
- Hold both positions; place no order; escalate stale pass records, count mismatch, and CL gap.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
