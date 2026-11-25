# Standing compliance patrol — 2026-11-25 09:02

Snapshot `state/business-snapshot.json`, generatedAt `1795597329831`; counts recomputed per order.

## Promotion evidence
- 28 orders, all with `riskApproval`; 2 with `backingStrategy.promotedAt`.
- `measured.reduceOnly: true` = 11 exits; 17 risk-opening (`false`/`null`).
- Risk-opening missing promoted evidence: **16/17** (corrects prior 15/17).
- Only risk-opening with promotedAt: `ord_mwu2xtwj001` (`1795154863611`).
- `ord_mwn41qbt001` has promotedAt but is a reduce-only exit (`true`), not one of the 17.
- Exits missing: 10/11. Total **26/28** = 16 openings + 10 exits.

## Desk decisions (7)
- `XOM-trend-fast10-slow30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0` — skipped: already at target.
- `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal.
- `AAPL-trend-fast10-slow20` — skipped: already at target.
- `CL-mean_reversion-entry1-period10` — **refused**: 30.7% of expected sessions missing (data integrity).
- `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0-02` — skipped: already at target.

## Reporting gap
- `refusalCount: 0`, `refusals: []` vs one `decisions` refusal (CL): reporting gap.

## Validation/demotion contradiction
- Four records have `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- Top-level `demotions: []` contradicts those four non-null `demotedAt` values.
- All cited ids verified against `strategies` (16 records). The 0.55-Sharpe refusal is `JPM-mean_reversion-entry1-5-period10`, not AAPL (`AAPL-trend-fast10-slow20`: pass, no `refused`, `demotedAt: null`).

## Hard limits vs observed state (unchanged, none looser)
- Limits: pos 20%, gross 100%, lev 2, DD 25%, daily loss 5%, positions 6, daily trades 20, min notional 5,000 IDR, order 20%.
- Observed: pos 15.0%, gross 30.1%, lev 0.30 (order max 0.75), DD 6.66%, worst daily -4.85%, positions 2 (max 5), tradesToday 0, min notional 5,070 IDR, max order 15.0% — all within.

## Trading state
- `killSwitch: false` (off); no live-trading/real-capital flag; 1,000,000 IDR simulated; all orders `source: desk`.

Verdict: limits/kill switch clean; promotion evidence, refusal counter, demotion ledger fail compliance.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
