# Standing compliance patrol — 2026-11-27 00:00 (office clock)

VERDICT: Hard-limit posture PASS; promotion-proof completeness FAIL — four orphan orders exist with strategies not promoted at time of execution.

## Orders Without Promoted Strategies (4 found)

Four orders executed with "orphan exit" reasons — strategies were not promoted at time of order:

1. **ord_mwq1q9c9009** (IWM sell) — strategy `IWM-mean_reversion-entry1-5-period10` not promoted
2. **ord_mwk6t684001** (XOM sell) — strategy `XOM-trend-fast30-slow40` not promoted
3. **ord_mwe95qfj003** (GLD buy) — strategy `GLD-momentum-lookback30-threshold0` not promoted
4. **ord_mwe95qen001** (NVDA sell) — strategy `NVDA-mean_reversion-entry1-period20` not promoted

Note: `IWM-mean_reversion-entry1-5-period10` later gained promotion (ord_mwn41qbt001, ord_mwlnh9en003), but the four orphan orders above predate that promotion.

## Strategies: Promotion/Refusal Status

| Strategy | Status | Key Metric |
|---|---|---|
| `XLE-trend-fast10-slow20` | research | demoted OOS sharpe -1.14 < 0.5 floor |
| `XLE-trend-fast10-slow30` | research | never promoted; OOS sharpe -1.80 |
| `NVDA-mean_reversion-entry1-period20` | research | demoted OOS sharpe -0.63 < 0.5 floor |
| `XOM-trend-fast15-slow20` | research | refused OOS sharpe -0.10 < 0.5 floor |
| `XOM-trend-fast10-slow30` | **promoted** | clears all 5 office criteria |
| `GLD-momentum-lookback30-threshold0` | **promoted** | OOS sharpe 1.63, hold-out validated |

## Limit Violations

**None detected.** All orders within risk limits:
- maxPositionPct 0.2 (all postPositionPctOfNav ≤ 0.15)
- maxGrossExposurePct 1.0 (gross ≈30.5% NAV)
- maxLeverage 2 (leverage 0.305x)
- maxDrawdownPct 0.25 (drawdown 6.69%)
- maxOpenPositions 6 (open positions: 2)
- maxDailyTrades 20 (tradesToday: 0)
- maxOrderNotionalPct 0.2, minNotionalIdr 5000 (all above threshold)

## Data Integrity Concerns

Four "orphan exit" orders indicate strategies executed without promoted status. This warrants review:
- Ensure orphan orders are either retroactively validated against a promoted strategy, or flagged as non-compliant and excluded from future auto-execution.
- The `IWM-mean_reversion-entry1-5-period10` case shows promotion is possible — missing promotions may reflect timing gaps in the promotion pipeline.

## Recommendations

1. **Promote** `XOM-trend-fast10-slow30` — already promoted and clears all criteria; maintain current status.
2. **Refuse/keep refused** `XLE-trend-fast10-slow20`, `NVDA-mean_reversion-entry1-period20`, `XOM-trend-fast15-slow20` — all fail OOS sharpe < 0.5 floor.
3. **Keep research** `XLE-trend-fast10-slow30` — poor OOS performance does not yet meet promotion thresholds.
4. **Investigate orphan orders** — four executed strategies without promoted status; reconcile with promotion pipeline or mark as non-tradable until validated.
5. **Audit promotion pipeline** — ensure strategies receive promotion validation before desk execution to prevent orphan exits.

## Boundaries

Live trading OFF, real capital OFF, external publishing OFF; not a licensed broker or adviser.

## Code-enforced limits only

- 20% NAV per instrument, 100% NAV whole book, 2x leverage, 25% drawdown, 5% max day loss, at most 6 positions, 20 trades/day, 20% NAV per order.

## Open failure carried forward

Promotion proof is not joined to orders — the FAIL stands until on-order proof and the demotion/validation inconsistency are reconciled.