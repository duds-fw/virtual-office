# Standing compliance patrol — 2026-11-25 02:12

Source: `state/business-snapshot.json` (generatedAt 1795572729842). Read-only.

## Orders / promotion evidence
- 28 orders; `riskApproval` present on 28/28; `backingStrategy.promotedAt` on 2.
- `measured.reduceOnly === true`: 11 reduceOnly exits; risk-opening (false/null): 17.
- Risk-opening with promoted evidence: 1. **Missing promoted evidence: 16 of 17 risk-opening orders.**
- Evidenced: `ord_mwu2xtwj001` (risk-opening, 1795154863611); `ord_mwn41qbt001` (exit, 1795066165915).

## Desk decisions (7)
- skipped XOM-trend-fast10-slow30/XOM — no entry signal.
- skipped GLD-momentum-lookback30-threshold0/GLD — already at target.
- skipped IWM-mean_reversion-entry1-5-period10/IWM — no entry signal.
- skipped AAPL-trend-fast10-slow20/AAPL — already at target.
- **refused CL-mean_reversion-entry1-period10/CL — data integrity: 30.9% of expected sessions missing.**
- skipped XMRUSD-mean_reversion-entry2-period30/XMRUSD — no entry signal.
- skipped GLD-momentum-lookback30-threshold0-02/GLD — already at target.

## Hard limits vs observed
- maxPositionPct 0.2 vs peak 0.1501; maxOrderNotionalPct 0.2 vs peak 0.1501; minNotionalIdr 5000 vs smallest order 5,070.14 IDR.
- maxGrossExposurePct 1 / maxLeverage 2 vs peak post 0.7496; now 0.3044 leverage (gross 282,488.57 / NAV 928,144.25 IDR).
- maxDrawdownPct 0.25 vs 0.0719; maxDailyLossPct 0.05 vs worst observed dailyChangePct -0.0485, tradesToday 0.
- maxOpenPositions 6 vs peak 5 (now 2); maxDailyTrades 20 vs peak 3 (now 0). No limit breached or loosened.
- `risk.killSwitch: false`, killSwitchFile `risk-kill-switch`; no live-trading/real-capital enablement in snapshot — simulated desk book and paper fills only.

## Ledger gaps
- `refusalCount: 0` and `refusals: []` vs the recorded CL refusal above: reporting gap.
- `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt` on 4: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 — contradicts `demotions: []`.
- All 16 strategy ids verified; every order/decision/promotion id resolves to a listed strategy. No orphan ids.

Verdict: limits hold on the simulated book; promotion-evidence, refusal and demotion ledgers are inconsistent.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
