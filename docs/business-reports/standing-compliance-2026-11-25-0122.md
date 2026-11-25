# Standing compliance patrol — 2026-11-25 01:22

Source: `state/business-snapshot.json` (read-only).

## Order evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy` with `promotedAt`: ord_mwu2xtwj001, ord_mwn41qbt001.
- `riskApproval.measured.reduceOnly === true`: 11 exits. Risk-opening orders (`reduceOnly` false/null): 17.
- Promoted backing on risk-opening orders: 1. Missing promoted evidence: **16 of 17 risk-opening orders**.
- The other promoted backing (ord_mwn41qbt001) is a reduceOnly exit; it covers no new exposure.

## Desk decisions (7)
- skipped (no entry signal): XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30.
- skipped (already at target): GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
- refused: **CL-mean_reversion-entry1-period10** — data integrity: 30.9% of expected sessions missing.

## Refusal reporting
- `refusalCount: 0` and `refusals: []` conflict with the logged CL refusal decision: a reporting gap.

## Hard limits vs observed state
- Position 0.1501 <= 0.2; gross 0.3044 <= 1 (peak 0.7496); leverage 0.3044 <= 2 (peak 0.7496).
- Drawdown 0.0719 <= 0.25; daily loss 0.0057 <= 0.05 (worst observed dailyChangePct -0.0485).
- Open positions 2 <= 6 (peak 5); tradesToday 0 <= 20 (peak 3).
- Minimum order notional 5,070.14 >= 5,000; max orderPctOfNav 0.1501 <= 0.2.
- No observed breach; no limit is looser than recorded.

## Kill switch and mode
- `risk.killSwitch: false`. No `liveTrading`/`realCapital` flag is enabled anywhere in the snapshot.
- All 28 orders are desk-filled on the simulated book; "paper_only" appears only in two strategy notes.

## Validation ledger
- pass + nested `validation.refused` (01:22:09Z) + `demotedAt`: GLD-momentum-lookback30-threshold0, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Yes, this contradicts `demotions: []`: all four are omitted; GLD-momentum-lookback30-threshold0 still shows "promoted" (re-promoted 1795154863611).

## Id verification
- 16 strategy records. Every id cited by orders, decisions and promotions resolves to a listed strategy id; no orphan ids.

Verdict: limits and paper-only posture hold; ledgers under-report one refusal, four demotions and 16 unbacked risk-opening orders.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
