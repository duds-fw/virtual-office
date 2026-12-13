# Standing Risk Patrol — 2026-12-14

Scope: routine risk patrol (read-only). Sources: `state/business-snapshot.json`, `node portfolio.js account`, `node risk-engine.js report`. Simulated capital only; live trading OFF; real capital OFF.

## Book (from portfolio / risk-engine)
- NAV 908,844.51 IDR | cash 1,047,469.32 IDR | gross 684,050.38 IDR | net -138,624.81 IDR | leverage 0.7579x.
- Realised P&L -83,470.68 IDR | fees paid 11,643.90 IDR | peak NAV 1,000,000 IDR | drawdown 9.12%.
- Open positions: 5 (limit 6). Trades today: 0 (limit 20). Kill switch: off.

## Positions and concentration (NAV 908,844.51 IDR)
- GLD (etfs) short 0.0219982078 @ avg 6,468,857.44, mark 6,267,468.89, value 137,873.08 IDR, uPnL +4,430.19 IDR. 15.17% of NAV (limit 20%). Strategy: GLD-momentum-lookback30-threshold0 (promoted).
- IWM (etfs) long 0.0281621701 @ avg 4,855,237.66, mark 4,841,430.75, value 136,345.20 IDR, uPnL -388.83 IDR. 15.00% of NAV. Strategy: IWM-mean_reversion-entry1-5-period10 (promoted).
- MXNUSD (fx) short 148.0506487 @ avg 923.2727, mark 923.7248, value 136,758.05 IDR, uPnL -66.93 IDR. 15.05% of NAV. Strategy: MXNUSD-momentum-lookback30-threshold0 (promoted).
- CAT (equities) short 0.0140251602 @ avg 9,746,136.40, mark 9,747,230.00, value 136,706.46 IDR, uPnL -15.34 IDR. 15.04% of NAV. Strategy: CAT-momentum-lookback40-threshold0 (promoted).
- EEM (etfs) long 0.1294050395 @ avg 1,053,804.30, mark 1,053,804.30, value 136,367.59 IDR, uPnL 0.00 IDR. 15.00% of NAV. Strategy: EEM-mean_reversion-entry1-period10 (promoted).
- Gross check: 137,873.08 + 136,345.20 + 136,758.05 + 136,706.46 + 136,367.59 = 684,050.38 IDR (matches). 75.27% of NAV.

## Hard limits
- Instrument ≤20% of NAV (0.2): largest 15.17% (GLD) — PASS.
- Whole book ≤100% of NAV (1.0): 75.27% — PASS.
- Leverage ≤2x (2.0): 0.758x — PASS.
- Drawdown ≤25% (0.25): 9.12% — PASS.
- Daily loss ≤5% (0.05): UNVERIFIABLE from snapshot (no `dailyPnlIdr`/same-day loss field). tradesToday=0, so no realized-loss signal today; limit not computable from state alone.
- Open positions ≤6: 5 — PASS.
- Trades today ≤20: 0 — PASS.
- Single order ≤20% of NAV (0.2): no new orders today — PASS by record.

## Desk / refusals
- Kill switch file: off. No desk refusals recorded in snapshot. No risk warnings field present.

## Data integrity
- Market gaps: none (business-market.json gaps empty). 50 instruments present with bars; no gap flagged.

## Material risk (one)
Gross exposure is 75.27% of NAV with 5/6 position slots used and every position sized near the 15% cluster; one more full-size position would push gross above ~90% and leave no headroom for adverse moves before the 100% gross cap. Concentration is within limit but headroom is thin.

## Concrete action (one)
Before opening a 6th position, require the pre-trade risk check to confirm post-trade gross stays below 90% of NAV (an internal buffer under the 100% hard cap) and record the check in the order decision.
