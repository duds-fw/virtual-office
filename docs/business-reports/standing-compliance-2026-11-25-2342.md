# Standing compliance patrol — 2026-11-25 23:42

Source: `state/business-snapshot.json` (date 2026-11-25, generatedAt 1795563729823).

## Orders and promoted evidence
- 28 orders total; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy` with `promotedAt`: ord_mwu2xtwj001 (GLD-momentum-lookback30-threshold0) and ord_mwn41qbt001 (IWM-mean_reversion-entry1-5-period10).
- `measured.reduceOnly`: 11 reduceOnly exits; 17 risk-opening orders (4 `false`, 13 `null`).
- 16 of 17 risk-opening orders lack promoted backing evidence; only ord_mwu2xtwj001 qualifies. The one evidenced reduceOnly exit is ord_mwn41qbt001.

## Desk decisions
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — refused: data integrity, 30.9% of expected sessions missing (CL refusal).
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed state
- Position 0.149–0.155 <= 0.2; gross/leverage 0.304 <= 1 / 2; drawdown 0.0719 <= 0.25.
- Worst recorded dailyChangePct -0.0485 >= -0.05; max orderPctOfNav 0.1500 <= 0.2; min notional 5,070 IDR >= 5,000.
- Open positions 2 (historical peak 5) <= 6; tradesToday 0 (historical peak 3) <= 20.
- No configured limit is looser than stated; every observed value is inside its ceiling/floor.

## Controls
- `risk.killSwitch: false` — kill switch off. No live-trading or real-capital flag appears in the snapshot; simulated book, nominal capital 1,000,000 IDR.

## Reporting gaps
- `refusalCount: 0` and `refusals: []`, yet the desk recorded one refusal: CL-mean_reversion-entry1-period10 / CL ("data integrity: 30.9% of expected sessions missing"). Under-reporting gap.
- 4 strategies carry `validation.result: "pass"` while also holding nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. All are status `research`.
- That contradicts top-level `demotions: []`: demotion is present on strategy records but absent from the aggregate.
- Strategy ids verified against the file: 16 records; every id referenced by orders, `backingStrategy`, decisions and promotions resolves to one of them. No unknown ids.

Verdict: exposure and controls inside policy; evidence, refusal and demotion reporting are inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
