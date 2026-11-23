# Standing compliance patrol — 2026-11-23 04:53

Source: /home/stocks/state/business-snapshot.json (date 2026-11-23, generatedAt 1795409529483). Simulated capital only.

## 1. Limit table

| Hard rule | Limit | Measured | Result |
|---|---|---|---|
| One instrument | 20% of NAV | AAPL 136,327.90 = 14.66%; GLD 134,724.92 = 14.49% | PASS |
| Whole book | 100% | gross 271,052.81 = 29.15% | PASS |
| Leverage | 2x | 0.2915x | PASS |
| Drawdown | 25% | 7.00% | PASS |
| Daily loss | 5% | worst recorded -4.85% (ord_mw4fm4yh011) | PASS on record |
| Open positions | 6 | 2 | PASS |
| Trades a day | 20 | 0 | PASS |
| One order | 20% | 152,374.02 = 16.39% | PASS |
| Min notional | 5,000 | 5,383.52 | PASS |
| Kill switch | — | false | PASS |

Closest approaches, all inside limits: largest order 16.39% (headroom 3.61pp); drawdown 7.00% (headroom 18pp).

## 2. Orders and refusals

27 orders, all filled, all source "desk", all riskApproval.warnings empty; 27 matching fills. Four orphan exits, all reduceOnly with postPositionPctOfNav 0 — correctly not blocked (risk-reducing exits are never blocked).

One refusal worth noting: decision for CL-mean_reversion-entry1-period10 refused — "data integrity: 30.2% of expected sessions missing"; strategy is research, holds no position.

## 3. Standing

Two open positions, both backed by promoted strategies with passing validations:
- AAPL long 136,327.90 (14.66%) — AAPL-trend-fast10-slow20, promoted this tick (quality_assurance), validation pass.
- GLD short 134,724.92 (14.49%) — GLD-momentum-lookback30-threshold0, promoted, validation pass.

Promotions this tick (2026-11-23T04:52Z): XOM-trend-fast10-slow30, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20. Refusals recorded at the same instant for five research strategies; none holds a position.

## 4. Boundaries

Simulated capital only: capital 1,000,000 IDR, NAV 929,954.26, cash 928,351.29, realizedPnl -63,738.22, feesPaid 6,909.34; live trading off, real capital off, external publishing off.

## 5. Verdict

CLEAR — all hard limits pass on the snapshot's figures; no order refused by the risk engine, no risk-reducing order blocked, no open position rests on a refused strategy.
