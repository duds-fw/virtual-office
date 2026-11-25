# Standing compliance patrol — 2026-11-25 01:02

Source: `/home/stocks/state/business-snapshot.json`.

## Orders
- 28 orders; 28/28 have `riskApproval`.
- `backingStrategy.promotedAt`: 2/28 (`ord_mwu2xtwj001`, `ord_mwn41qbt001`).
- `measured.reduceOnly=true`: 11 exits; `false`: 4; `null`: 13.
- Risk-opening (`false`/`null`): 17; missing promoted evidence: 16 of 17 risk-opening orders (only `ord_mwu2xtwj001` has `promotedAt`).

## Desk decisions (7)
- Skipped/no entry: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30.
- Skipped/already at target: GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
- Refused: CL-mean_reversion-entry1-period10 — data integrity, 30.9% of expected sessions missing.

## Hard limits vs observed
- Current: position 15.5%≤20%, gross 30.4%≤100%, leverage 0.304≤2, drawdown 7.19%≤25%.
- Worst approval: pos 15.04%≤20%, gross/lev 75.0%≤100%/2, positions 5≤6, order 15.0%≤20%, min notional 5,383≥5,000 IDR.
- Worst daily change -4.85% within 5% loss; `tradesToday=0`≤20. No limit loosened.

## Mode
- `risk.killSwitch=false` (off); no live-trading or real-capital enablement in snapshot; all 28 orders `source:"desk"` in simulated book.

## Gaps
- `refusalCount: 0`, `refusals: []` vs recorded desk refusal of CL-mean_reversion-entry1-period10 — reporting gap.
- `validation.result:"pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10; contradicts top-level `demotions: []`.
- Verified all 16 `strategies[].id`: XLE 10/20,10/30; XOM 10/30,15/20,10/40,30/40; GLD 0,0-02; NVDA 1/20; JPM 1/30,1.5/10; IWM 1.5/10; AAPL 10/20; CL 1/10,1.5/10; XMRUSD 2/30. All 7 decision and 2 backing ids match; no orphans.

Verdict: Within hard limits and kill switch off; promotion-evidence and refusal/demotion records incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
