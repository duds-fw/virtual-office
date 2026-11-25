# Standing compliance patrol — 2026-11-25 03:22

Snapshot `state/business-snapshot.json`, generatedAt `1795576929842`; read-only review.

## Orders and promotion evidence
- 28 orders (all `filled`, source `desk`); 28/28 carry `riskApproval`.
- 2/28 carry `backingStrategy` with `promotedAt`: ord_mwu2xtwj001, ord_mwn41qbt001.
- Per `riskApproval.measured.reduceOnly`: 11 reduceOnly exits, 17 risk-opening orders (4 `false` + 13 `null`).
- Risk-opening with promoted evidence: 1/17. Missing promoted evidence: **16/17** — computed, matching recent ticks (not assumed).
- One reduceOnly exit also carries backing; exits are not held to the promotion-evidence rule.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- **CL-mean_reversion-entry1-period10 / CL — refused: data integrity: 30.7% of expected sessions missing.**
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed state
- Position 15% of NAV each < 20%; gross/leverage 0.3014 < 1.0 / 2.0; drawdown 0.0666 < 0.25.
- Open positions 2 < 6; risk.tradesToday 0 < 20; largest order 15.0% of NAV < 20%; smallest notional Rp5,070.14 > Rp5,000 floor.
- maxDailyLossPct 0.05: no daily-loss field or breach evidence in snapshot; no limit is loosened by this patrol.
- killSwitch false; no live-trading or real-capital enabling flag appears in the file; policy notes say `paper_only`; 1,000,000 IDR simulated book.

## Reporting and ledger gaps
- `refusalCount: 0` / `refusals: []` contradict the recorded CL desk refusal — refusal reporting gap.
- `validation.result: "pass"` together with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (all refused 2026-11-25T03:22:09Z). This contradicts top-level `demotions: []`: ledger entries missing or fields stale.
- All 16 strategy ids in the file verified; every strategy id used by orders, decisions and promotions exists in `strategies[]`; no unknown ids.

Verdict: hard limits hold and the book is paper-only, but promotion-evidence, refusal and demotion records are incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
