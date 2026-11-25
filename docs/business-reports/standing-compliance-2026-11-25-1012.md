# Compliance patrol — 2026-11-25 10:12
Snapshot generatedAt 1795601529860 (state/business-snapshot.json); read-only check.

## Orders (28)
riskApproval 28/28; backingStrategy.promotedAt 2/28.
reduceOnly true exits 11; false/null openings 17.
All-28 recompute: openings missing promoted evidence 16/17 (only ord_mwu2xtwj001 has it); exits missing 10/11 (ord_mwn41qbt001 has it but is reduceOnly).
Total missing 26/28 = 16 openings + 10 exits. Prior 15/17 counted both promoted orders as openings; ord_mwn41qbt001 is an exit.

## Desk decisions (7)
Skipped (no entry): XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30; skipped (at target): GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
REFUSED: CL-mean_reversion-entry1-period10 — "data integrity: 30.7% of expected sessions missing".

## Limits / state
Position .20 vs .1507; gross 1 vs .3014; leverage 2 vs .3014; drawdown .25 vs .0666; daily loss .05 vs 0 trades / -15.10 IDR.
Open 6 vs 2; daily trades 20 vs 0; min notional 5000 vs 5070.14; max order .20 vs .15014. No breach; no looser limit.
killSwitch false (off); no live-trading/real-capital enable flag; capital 1,000,000 IDR and 28 desk/filled orders are simulated.

## Gaps
refusalCount: 0, refusals [] vs CL refusal above — reporting gap.
pass + nested refused + demotedAt: XLE-trend-fast10-slow20 (-0.97 OOS), XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40/24), JPM-mean_reversion-entry1-5-period10 (0.55).
Top-level demotions: [] contradicts those four demotedAt values.
0.55-Sharpe refusal = JPM-mean_reversion-entry1-5-period10, not AAPL (AAPL pass, no refused, demotedAt null).

## Strategy ids (16 verified)
XLE[trend-fast10-slow20,trend-fast10-slow30]; XOM[trend-fast10-slow30,trend-fast15-slow20,trend-fast10-slow40,trend-fast30-slow40]; GLD[momentum-lookback30-threshold0,momentum-lookback30-threshold0-02]; NVDA:mean_reversion-entry1-period20; JPM[mean_reversion-entry1-period30,mean_reversion-entry1-5-period10]; IWM:mean_reversion-entry1-5-period10; AAPL:trend-fast10-slow20; CL[mean_reversion-entry1-period10,mean_reversion-entry1-5-period10]; XMRUSD:mean_reversion-entry2-period30.
All 7 decision ids are in this set; no orphan ids.

Verdict: limits hold, killSwitch off, but promotion evidence and refusal/demotion records conflict; compliance unverified.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
