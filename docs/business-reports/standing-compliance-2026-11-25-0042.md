# Standing compliance patrol — 2026-11-25 00:42

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795567329878).

## Order evidence (28 orders)
- 28/28 orders carry `riskApproval`.
- 2 approvals carry `backingStrategy` with `promotedAt`: GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10.
- Via `riskApproval.measured.reduceOnly`: 11 reduceOnly exits (`true`); 17 risk-opening orders (`false`/`null`).
- Risk-opening with promoted backing evidence: 1. Missing promoted evidence: 16 of 17 risk-opening orders.
- The second evidence-bearing approval is a reduceOnly exit, not a risk-opening order; no present `backingStrategy` lacks `promotedAt`.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped — no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped — already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped — no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped — already at target.
- **CL-mean_reversion-entry1-period10 / CL — refused — data integrity: 30.9% of expected sessions missing** (CL refusal, by name).
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped — already at target.
- Reporting gap: `refusalCount: 0` and `refusals: []` despite the recorded CL desk refusal.

## Hard limits vs observed state
- All limits hold; none is looser than recorded: max position 0.150135 (current GLD ~0.155, AAPL ~0.149) < 0.2 cap.
- Gross exposure/leverage 0.30436 < 1 gross cap and < 2 leverage cap.
- Drawdown 0.071856 < 0.25; daily loss 0.0057 (net -5,267.03 IDR / NAV) < 0.05.
- Open positions 2 <= 6; tradesToday 0 <= 20; minimum order notional 5,070.14 IDR >= 5,000.
- Maximum order notional 0.150135 of NAV <= 0.2; no hard-limit value was widened.

## Strategy records
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (4).
- Yes — those demotions contradict top-level `demotions: []`.
- All 16 `strategies[]` ids verified: XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.
- Order reasons/backingStrategy, all 7 decisions and all 5 unique promotion ids resolve to those ids; no unresolved strategy id.

## Safety
- `risk.killSwitch: false` (off); snapshot carries no liveTrading/realCapital enablement, venue, or credentials; simulated book only.

Verdict: compliance gaps are documentation/evidence-only (16/17 promoted-evidence gap, CL refusal uncounted, demotion ledger mismatch); no hard-limit breach, kill switch off, no live/risk escape.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
