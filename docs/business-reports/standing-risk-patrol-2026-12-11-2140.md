# Standing Risk Patrol — 2026-12-11 21:40

Scope: routine risk patrol. Read-only view of business-snapshot.json and risk-engine report. Simulated capital only; no live trading; no real brokers.

## Book (from portfolio / risk-engine)
- NAV 911,274.16 IDR | cash 911,274.16 IDR | positions value 0 (cash-settled short/long booked) | gross 273,468.06 IDR | net 0 IDR | leverage 0.3062x.
- Realised P&L -83,470.68 IDR | fees paid 10,824.40 IDR | peak NAV 1,000,000 IDR | drawdown 8.87%.
- Open positions: 2 (limit 6). Trades today: 2 (limit 20). Kill switch: off.

## Positions and concentration
- GLD (etfs) short 0.021998207777561337 @ avg 6,468,857.44 IDR, mark 6,215,689.48 IDR, value 136,734.03 IDR, unrealised P&L +5,569.24 IDR. 15.00% of NAV (limit 20%). Strategy: GLD-momentum-lookback30-threshold0 (promoted).
- IWM (etfs) long 0.028162170059836403 @ avg 4,855,237.66 IDR, mark 4,855,237.66 IDR, value 136,734.03 IDR, unrealised P&L 0 IDR. 15.00% of NAV (limit 20%). Strategy: IWM-mean_reversion-entry1-5-period10 (promoted).
- Check: 136,734.03 + 136,734.03 = 273,468.06 IDR = gross; 273,468.06 / 911,274.16 = 30.00% of NAV.

## Hard limits
- Instrument ≤20% of NAV (0.2): largest 15.00% (GLD, IWM) — PASS.
- Whole book ≤100% of NAV (1.0): 30.00% — PASS.
- Leverage ≤2x (2.0): 0.3062x — PASS.
- Drawdown ≤25% (0.25): 8.87% — PASS.
- Daily loss ≤5% (0.05): UNVERIFIABLE — risk snapshot exposes only `killSwitch`, `limits`, `tradesToday`; no same-day P&L/loss field exists. tradesToday=2 confirms activity but not the day's net loss. No figure inferred.
- Open positions ≤6: 2 — PASS.
- Trades today ≤20: 2 — PASS.
- Single order ≤20% of NAV (0.2): last recorded orders within limit (per order riskApproval at time of check) — PASS by record.

## Desk / refusals
- Kill switch file `risk-kill-switch`: off. Refusals: none recorded in snapshot (desk decisions empty). No risk warnings field present.

## Data integrity
- Market gaps: none (business-market.json gaps empty). No instrument flagged not tradable in gaps.

## Material risk (one)
The 5% daily-loss cap remains unmeasurable from the snapshot (no `dailyPnlIdr`/same-day loss field), while 2 trades executed today. A loss-day cannot be proven inside the limit from state alone.

## Concrete action (one)
Emit `risk.dailyPnlIdr` (same-day realised + unrealised P&L) in the snapshot so the 0.05 daily-loss test is computable against NAV (911,274.16 IDR) instead of reported UNVERIFIABLE.
