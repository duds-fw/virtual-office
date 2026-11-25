# Standing compliance patrol — 2026-11-25 07:12
Source: state/business-snapshot.json, generatedAt 1795590729877. Read-only.

## Orders (28)
- 28/28 have riskApproval; 2/28 have backingStrategy.promotedAt.
- reduceOnly true: 11 exits; false/null: 17 risk-opening orders.
- Risk-opening missing promoted evidence: 16 of 17 (corrects prior 15/17).
- Reduce-only exits missing it: 10 of 11. Total: 26 of 28 (16+10).
- Only risk-opening order with promotedAt: ord_mwu2xtwj001 (1795154863611).
- ord_mwn41qbt001 carries promotedAt but is reduceOnly:true — exit, not opening.

## Desk decisions (7)
- XOM-trend-fast10-slow30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0: skipped, already at target.
- IWM-mean_reversion-entry1-5-period10: skipped, no entry signal.
- AAPL-trend-fast10-slow20: skipped, already at target.
- CL-mean_reversion-entry1-period10: REFUSED, data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0-02: skipped, already at target.
- Gap: refusals: [] / refusalCount: 0 despite the CL refusal.

## Hard limits vs observed (all within)
- Position 20% cap: worst 15.01%; now ~15.07% each (AAPL, GLD).
- Gross 100% cap: worst 74.96%; now 30.14%.
- Leverage 2 cap: worst 0.75; now 0.3014.
- Drawdown 25% cap: 6.66%.
- Daily loss 5% cap: net -15.10 IDR / NAV 933,396 (~0.0016%); worst recorded -4.85%.
- Open positions 6 cap: worst 5; now 2.
- Daily trades 20 cap: tradesToday 0; worst recorded 3.
- Notional 5,000 IDR floor: min 5,070.14.
- Order size 20% NAV cap: worst 15.01%.
- killSwitch false; no live-trading/real-capital flag; promoted records note paper_only.

## Validation vs demotion ledger
- pass + validation.refused + demotedAt: 4 records:
  - XLE-trend-fast10-slow20: OOS Sharpe -0.97 < 0.5.
  - XOM-trend-fast15-slow20: OOS Sharpe -0.24 < 0.5.
  - XOM-trend-fast10-slow40: OOS Sharpe 0.40 < 0.5; 24 trades < 30.
  - JPM-mean_reversion-entry1-5-period10: Sharpe 0.55 < 1.
- 0.55 refusal is JPM-mean_reversion-entry1-5-period10, not AAPL (AAPL: pass, no refused, demotedAt null).
- All 16 strategy ids checked against strategies[]; ids above match file.
- Yes: demotions: [] contradicts those four demotedAt + nested refusals.

Verdict: limits and kill switch clean; promotion evidence and refusal/demotion ledgers are not.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
