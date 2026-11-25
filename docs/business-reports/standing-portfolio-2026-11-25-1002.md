# Standing portfolio patrol — 2026-11-25 10:02

Sources: `business-snapshot.json` (1795600929858), `business-market.json` (1795600929836). Simulated IDR book; read-only.

## Book

- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28.
- Gross 281,307.46 (30.14% NAV); net -15.10 (-0.00% NAV); leverage 0.30.
- Realised P&L -63,738.22 (-6.37% of start); fees 6,919.48; drawdown 6.66%.
- Caps unchanged: gross 100%, leverage 2.0, drawdown 25%, positions 6 (observed 2), daily trades 20 (observed 0); kill switch off.

## Exposure — fresh `valueIdr / account.nav`

- Equities: AAPL long 0.02179094u, 140,646.18 = 15.07% NAV; unrealised -201.20.
- ETFs: GLD short 0.02370978u, 140,661.28 = 15.07% NAV; unrealised +4,255.09.
- Position cap 20.00% each: observed 15.07% both (4.93 pp headroom); gross cap 100.00%: observed 30.14%.

## Risk — data integrity

- CL: 115 bars, 51 missing sessions (30.7% of expected), longest hole 3, `tradable: false`; max move 4.27% vs 20.00% cap. `CL-mean_reversion-entry1-period10` is promoted with validation "pass" while its desk decision is refused for that integrity reason.
- Four `validation.result: "pass"` records also carry nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.97 < 0.5), `XOM-trend-fast15-slow20` (-0.24 < 0.5), `XOM-trend-fast10-slow40` (OOS 0.40 < 0.5; 24 trades < 30), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 < 1). Top-level `demotions: []` and `refusalCount: 0` disagree.

## Opportunity — research only, not a trade

- GLD ret20d -12.58%, ret5d -7.67%, ret1d -2.27% (last 325.45); short GLD unrealised +4,255.09. `GLD-momentum-lookback30-threshold0` measured OOS Sharpe 1.30 vs 0.50 floor. Research observation only.
- CL ret20d +7.67% excluded: CL is non-tradable (30.7% sessions missing).

## Action

- Hold AAPL and GLD at target; no order this tick. Carry the pass/refused/demotedAt mismatch into the next reconciliation.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
