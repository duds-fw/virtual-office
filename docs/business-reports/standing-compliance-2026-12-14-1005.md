# Standing Compliance Patrol — 2026-12-14 10:05

**Scope:** business snapshot `state/business-snapshot.json` (generated 2026-12-14). Owner bdc (QA & Compliance).

## Account / risk limits
- Kill switch: **off**. Drawdown 9.12% vs 25% limit; leverage 0.76 vs 2.0; gross 75.3% vs 100%; 5 open positions vs 6 max; daily trades 0 vs 20 max. All within limits. No risk-approval warnings on any of the 30 orders.

## Orders worth noting
- 5 **orphan exits** (reduce-only sells/buys to close positions after a strategy was demoted/not promoted): XMRUSD, IWM, XOM, GLD, NVDA. Each carried `reduceOnly: true` and cleared risk checks.
- No rejected/blocked orders at the top level (`refusalCount: 0`, `refusals: []`).

## Strategy promotions / refusals
- Promoted: 9 distinct strategies (incl. EEM, CAT, MXNUSD, GLD, XMRUSD, IWM, AAPL). 2 demotions recorded (XMRUSD sharpe 0.93 < 1; GLD-momentum-lookback30-threshold0-02 OOS sharpe 0.36 < 0.5).
- 6 strategies carry a `validation.refused` block with failed criteria (sharpe < 1, OOS sharpe < 0.5, < 30 trades, < 10 OOS trades). All remain in `research` status; none promoted.

## Verdict
No compliance breach on account or order flow. Items to track: orphan exits and the six refused-promotion candidates; both are already contained (reduce-only / research status). Clear.
