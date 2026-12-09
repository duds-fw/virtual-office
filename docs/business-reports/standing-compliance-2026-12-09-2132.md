# Standing compliance patrol — 2026-12-09 21:32

Source: `state/business-snapshot.json`, generatedAt 1796823138240. 30 order records reviewed.

## Promoted-evidence audit
- 11/30 orders carry a non-null `backingStrategy.promotedAt`; 19/30 are missing (7 risk-opening, 12 reduce-only exits).
- `ord_mxbb9tmy001` carries `backingStrategy` with `promotedAt: null` (orphan exit) — 1 of the 12 exits with a backingStrategy block has no promoted evidence.
- Orphan exits (`reduceOnly: true`, no backing strategy) account for most of the gap; no order is blocked from execution by this, but the audit trail is incomplete.

## Desk decisions
- 4 strategies skipped: GLD (already at target), IWM (no entry signal), AAPL (already at target), XMRUSD (no entry signal).
- `refusals: []`, `refusalCount: 0` — matches the recorded decisions (no desk refusal this run).

## Hard limits vs observed state
- Position 15.2% ≤ 20%; gross 30.3% ≤ 100%; leverage 0.30 ≤ 2; drawdown 8.93% ≤ 25%; daily loss within 5%.
- Open positions 2 ≤ 6; `risk.tradesToday` 1 ≤ 20; min order 5,070 IDR ≥ 5,000; max order 15.0% ≤ 20%. No limit breached or loosened.
- `killSwitch: false`; simulated book only, no live-trading/real-capital flag.

## Validation/demotion consistency
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt` on: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- `demotions[]` lists only 2 entries (XMRUSD, GLD-momentum-lookback30-threshold0-02) against 7+ per-strategy `demotedAt` timestamps — stale aggregate.
- `promotions[]` still includes GLD-momentum-lookback30-threshold0-02 despite its demotion.

## Near-limit watch
- XMRUSD-mean_reversion-entry2-period30 drawdown 23.6% (ceiling 25%); account drawdown 8.93% (proposed 10% suspension trigger, not yet ratified); IWM turnover 114%.

Verdict: compliant on hard limits and kill switch; promoted-evidence, refusal-count and demotion-log records are unreliable. Read-only patrol: no state changed, no order placed.