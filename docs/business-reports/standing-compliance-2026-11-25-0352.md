# Standing compliance patrol — 2026-11-25 03:52
Snapshot `state/business-snapshot.json`, generatedAt 1795578729841.

## Orders / promotion evidence
- 28/28 orders carry `riskApproval`; all `warnings: []`.
- 2/28 carry `backingStrategy.promotedAt`: GLD-momentum-lookback30-threshold0 (`ord_mwu2xtwj001`, 1795154863611), IWM-mean_reversion-entry1-5-period10 (`ord_mwn41qbt001`, 1795066165915).
- `measured.reduceOnly`: 11 exits (`true`), 17 risk-opening (`false`/`null`).
- Risk-opening orders missing promoted evidence: **16/17** (verified; only `ord_mwu2xtwj001` has it; the other evidence-bearing order is an exit).

## Desk decisions (6 skipped, 1 refused)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target
- **CL-mean_reversion-entry1-period10 / CL — refused: data integrity, 30.7% of expected sessions missing**
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target

## Reporting gap
- `refusalCount: 0` and `refusals: []` despite 1 `action: "refused"` decision (CL above).

## Validation vs demotion ledger
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Contradicts `demotions: []`: 10 strategies carry `demotedAt`; ledger empty.

## Hard limits vs observed (no limit relaxed)
- Position 20% vs 15.1%/15.1% NAV; gross 100% vs 30.1%; leverage 2 vs 0.301; drawdown 25% vs 6.66%; positions 6 vs 2; daily trades 20 vs 0.
- Min notional 5,000 IDR vs lowest 5,070 IDR; max order 20% NAV vs highest 15.01%. Daily loss 5%: no breach, `tradesToday: 0` (realized −63,738 IDR is cumulative).

## Safety / ids
- `risk.killSwitch: false` (off); no live-trading/real-capital flags; simulated 1,000,000 IDR paper book.
- Every id in orders, decisions, promotions and backingStrategy resolves among the 16 `strategies` records.

Verdict: within all hard limits; promotion evidence, refusals and demotions ledgers inconsistent — repair needed.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
