# Standing compliance patrol — 2026-11-25 10:52

Source: `state/business-snapshot.json`, generatedAt `1795603929867`. NAV 933,396.19 IDR; 2 open positions; 28 filled desk orders, all with `riskApproval`.

## Promoted evidence (all 28 orders recomputed)
- `backingStrategy.promotedAt` on 2/28: `ord_mwu2xtwj001` (risk-opening, GLD), `ord_mwn41qbt001` (reduce-only exit, IWM); both carry `strategyPromotedAt`.
- Risk-opening (`measured.reduceOnly` false/null): 17; 1 promoted → **16 of 17 missing**.
- Reduce-only exits (`reduceOnly: true`): 11; 1 promoted → **10 missing**.
- **26 of 28 lack promoted evidence** (16 openings + 10 exits); prior "15 of 17" miscounted the promoted exit as an opening. Verified breakdown confirmed.

## Seven desk decisions
1. XOM-trend-fast10-slow30: skipped, no entry signal.
2. GLD-momentum-lookback30-threshold0: skipped, already at target.
3. IWM-mean_reversion-entry1-5-period10: skipped, no entry signal.
4. AAPL-trend-fast10-slow20: skipped, already at target.
5. CL-mean_reversion-entry1-period10: **refused** — data integrity, 30.7% of expected sessions missing (CL desk).
6. XMRUSD-mean_reversion-entry2-period30: skipped, no entry signal.
7. GLD-momentum-lookback30-threshold0-02: skipped, already at target.
- Gap: `refusals: []`, `refusalCount: 0` despite the CL refusal.

## Hard limits vs observed (none looser)
- Position 0.20 vs peak 0.15014; gross 1.0 vs 0.74959; leverage 2.0 vs 0.74959.
- Drawdown 0.25 vs account 0.0666; daily loss 0.05 vs worst dailyChangePct −0.04851 (net −15.10 IDR).
- Open positions 6 vs peak 5 (now 2); daily trades 20 vs peak 3 (now 0); min notional 5000 IDR vs 5070.14; order notional 0.20 vs peak 0.15014.
- `killSwitch: false`; no live-trading/real-capital flag; simulated desk book only.

## Strategy consistency
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 — contradicts `demotions: []` (10 strategies carry `demotedAt`).
- 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not AAPL; `AAPL-trend-fast10-slow20` passes, `demotedAt: null`.

Verdict: limits hold, kill switch off; 26/28 orders lack promoted evidence and logs under-report refusals/demotions.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
