# Standing compliance patrol — 2026-11-25 14:52

**Task:** `task_k6vb90` "Standing compliance patrol" (owner `bdc`, phase Review)  
**Source:** `/home/stocks/state/business-snapshot.json` (`date` 2026-11-25, `generatedAt` 1795621929868)

## Book / mode confirmation
- **Simulated desk book only; live trading and real capital OFF.** No live-trading flag in snapshot; `risk.killSwitch: false`.
- Capital 1,000,000 IDR; NAV 933,396.19 IDR; cash 933,411.28 IDR; gross 281,307.46 IDR; net -15.10 IDR; leverage 0.30138; realized PnL -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.6604%; open positions 2.
- Positions: AAPL buy 0.02179094 @ 6,454,342.03 IDR = 140,646.18 IDR (uPnL -201.20 IDR); GLD sell 0.02370978 @ 5,932,628.05 IDR = 140,661.28 IDR (uPnL +4,255.09 IDR).

## Order / refusal observations
- 28 filled desk orders, 28 fills; **all 28 orders carry `riskApproval`**. No order `status` other than filled observed.
- **Promoted evidence gap:** only 2/28 orders carry `backingStrategy`+`strategyPromotedAt` (`ord_mwu2xtwj001` GLD sell, reduceOnly false; `ord_mwn41qbt001` IWM sell, reduceOnly true). Of 17 risk-opening orders (`measured.reduceOnly` false/null), 16 lack promoted backing; of 11 reduce-only exits (`reduceOnly: true`), 10 lack promoted backing. **26/28 orders missing promoted evidence.**
- **Decision/refusal logging gap:** 7 decisions recorded; `CL-mean_reversion-entry1-period10` action `refused`, reason "data integrity: 30.7% of expected sessions missing". However `refusals: []` and `refusalCount: 0` — refusal not surfaced in refusal log.

## Risk limits (observed vs configured)
| Limit | Config | Observed peak / current | Status |
|---|---:|---:|---|
| maxPositionPct | 0.20 | 0.15014 | OK |
| maxGrossExposurePct | 1.00 | 0.74959 | OK |
| maxLeverage | 2.00 | 0.74959 | OK |
| maxDrawdownPct | 0.25 | 0.06660 current | OK |
| maxDailyLossPct | 0.05 | -0.04851 worst dailyChangePct | OK (tight) |
| maxOpenPositions | 6 | 5 peak / 2 current | OK |
| maxDailyTrades | 20 | 3 peak / 0 today | OK |
| minNotionalIdr | 5,000 | 5,070.14 min | OK (tight) |
| maxOrderNotionalPct | 0.20 | 0.15014 | OK |

No configured limit observed looser than measured exposure.

## Strategy / audit consistency concerns
- `demotions: []` but 10 strategies carry `demotedAt`; 4 have `validation.result: "pass"` while also containing `validation.refused` and `demotedAt` (`XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`). Audit trail inconsistent.
- Active promoted strategies: `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `CL-mean_reversion-entry1-period10`, `XMRUSD-mean_reversion-entry2-period30`, `GLD-momentum-lookback30-threshold0-02` (7 promoted, status/validation present).

## Verdict
**No hard-limit breach or live-trading signal observed.** Compliance concerns: 26/28 orders lack promoted evidence; CL data-integrity refusal missing from `refusals/refusalCount`; demotion/validation audit fields are internally inconsistent. Read-only patrol; no state changed, no order placed.