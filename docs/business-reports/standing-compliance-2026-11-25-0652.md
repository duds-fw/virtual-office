# Standing Compliance Patrol — 2026-11-25 06:52
Snapshot `generatedAt: 1795589529876`; read-only check vs office rules.

## Order evidence (28 recomputed)
- `riskApproval`: 28/28; `backingStrategy.promotedAt`: 2/28; `reduceOnly: true` = 11 exits, other 17 risk-opening (`false`/`null`).
- Openings missing promoted evidence: **16 of 17**. Only `ord_mwu2xtwj001` (reduceOnly `false`) carries `promotedAt` 1795154863611.
- `ord_mwn41qbt001` carries `promotedAt` 1795066165915 but `reduceOnly: true` — exit, not an opening exception.
- Exits missing 10/11; **26/28 total lack it = 16 openings + 10 exits**. Prior "15 of 17" miscount corrected.

## Desk decisions
- skipped, no entry signal: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30.
- skipped, already at target: GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
- refused: CL-mean_reversion-entry1-period10 (CL) — "data integrity: 30.7% of expected sessions missing".

## Hard limits vs observed
- Position/order ≤0.20 NAV: max 0.15014. Gross ≤1, leverage ≤2: max 0.74959.
- Drawdown ≤0.25: 0.06660. Daily loss ≤0.05: worst −0.04851 (thin).
- Opens ≤6: max 5, now 2. Trades/day ≤20: max 3, now 0. Notional ≥5000: min 5070.14 (thin). None loosened.

## Safety / reporting / validation
- `killSwitch: false`; no live/real-capital enable flag; 1,000,000 IDR, orders `desk`/`filled`: simulated book, live and real off.
- Gap: `refusalCount: 0`, `refusals: []` despite the recorded CL desk refusal.
- 4 `pass` records carry nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Contradicts `demotions: []` (10 records have `demotedAt`).
- Ids (16): XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.
- 0.55-Sharpe refusal is JPM-mean_reversion-entry1-5-period10 (0.5479; "sharpe 0.55 is below 1"), not AAPL (pass, no `refused`, `demotedAt: null`).

Verdict: within limits, kill switch off; promoted evidence, refusal count and demotions are misreported, and the CL data gap is unresolved.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
