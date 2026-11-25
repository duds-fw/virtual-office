# Standing compliance patrol — 2026-11-25 00:02
Source: `state/business-snapshot.json` (generatedAt 1795564929949); read-only.

## Orders and promoted evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy.promotedAt`: ord_mwu2xtwj001, ord_mwn41qbt001.
- 11 orders are `reduceOnly: true` exits; 17 are risk-opening (`reduceOnly` null/false).
- Only 1 risk-opening order is evidenced (GLD sell ord_mwu2xtwj001, GLD-momentum-lookback30-threshold0, promotedAt 1795154863611); **16 of 17 risk-opening orders lack promoted evidence**.
- The second evidenced order, ord_mwn41qbt001, is a reduceOnly exit.

## Desk decisions (7)
- XOM-trend-fast10-slow30/XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0/GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10/IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20/AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10/CL — **refused**: data integrity, 30.9% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30/XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02/GLD — skipped: already at target.

## Reporting gaps
- `refusalCount: 0` / `refusals: []` vs the recorded CL refusal — refusal under-reported.
- `pass` + nested `refused` + `demotedAt` on 4: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 — contradicts top-level `demotions: []`.
- 16 ids verified in `strategies`; every decision, order/`backingStrategy` and promotion id resolves to them — no invented ids.

## Limits and safety
- No breach, no limit loosened: position ≤15.5%/20% cap; gross 30.4%/100%; leverage 0.304/2; drawdown 7.19%/25%; net/nav -0.57%/5% daily-loss; open 2/6; tradesToday 0/20; min notional 5,070 IDR/5,000 floor; max order 15.0%/20% NAV.
- `killSwitch: false` (not engaged); no live-trading or real-capital flag present; 1,000,000 IDR is the simulated book — live trading off.

Verdict: simulated limits hold and the kill switch is off, but promoted-evidence and refusal/demotion reporting is incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
