# Standing compliance patrol — 2026-11-25 02:32
Source: `/home/stocks/state/business-snapshot.json`; simulated 1,000,000 IDR book.

## Orders / evidence
- 28 orders; all 28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt` (ord_mwu2xtwj001, ord_mwn41qbt001).
- 11 reduceOnly exits (`measured.reduceOnly === true`); 17 risk-opening orders.
- 16 of 17 risk-opening orders lack promoted evidence; only ord_mwu2xtwj001 has `promotedAt` (1795154863611).

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — refused: data integrity, 30.9% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.
- Gap: `refusalCount: 0`, `refusals: []` despite the CL refusal above.

## Hard limits vs observed
- Position 15.5%≤20%, gross 30.4%≤100%, leverage 0.304≤2, drawdown 7.19%≤25%.
- Daily loss -0.57%≤5%, positions 2≤6, tradesToday 0≤20, min order 5,070≥5,000 IDR, max order 15.0%≤20%. No breach; no limit loosened.

## Safety
- `risk.killSwitch: false` (off); no live-trading or real-capital flag in the snapshot; capital is simulated.

## Validation / demotions
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt` on 4: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Each refusal cites a below-floor metric; contradicts top-level `demotions: []`.

## Strategy ids
- All 16 verified: XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.
- All 7 decisions, promotions and order strategy ids resolve to these; none unknown.

Verdict: within hard limits, but evidence, refusal-count and demotion records are inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
