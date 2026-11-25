# Standing compliance patrol — 2026-11-25 09:12

Source: `state/business-snapshot.json`, generatedAt 1795597929889.

## Promoted-evidence audit (all 28 orders recounted)
- Orders 28; with `riskApproval` 28/28.
- With `backingStrategy.promotedAt`: 2 — `ord_mwu2xtwj001`, `ord_mwn41qbt001`.
- Risk-opening (`measured.reduceOnly` false or null): 17; missing promoted evidence **16 of 17**; only `ord_mwu2xtwj001` carries `promotedAt`.
- Reduce-only exits (`reduceOnly: true`): 11; missing promoted evidence 10; `ord_mwn41qbt001` is an exit carrying it.
- Total missing **26 of 28** (16 openings + 10 exits). Prior "15 of 17" was a miscount; `ord_mwn41qbt001` is not an opening.

## Desk decisions (7; all ids verified in `strategies`)
- XOM-trend-fast10-slow30 (XOM): skipped — no entry signal.
- GLD-momentum-lookback30-threshold0 (GLD): skipped — already at target.
- IWM-mean_reversion-entry1-5-period10 (IWM): skipped — no entry signal.
- AAPL-trend-fast10-slow20 (AAPL): skipped — already at target.
- CL-mean_reversion-entry1-period10 (CL): **refused** — data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 (XMRUSD): skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02 (GLD): skipped — already at target.
- Reporting gap: `refusalCount: 0`, `refusals: []` vs the recorded CL refusal.

## Hard limits vs observed state
- Peak position 0.1501 <= 0.2; peak gross/leverage 0.7496 <= 1 / 2 (now 0.3014).
- Drawdown 0.0666 <= 0.25; worst daily change -0.0485 within 0.05; tradesToday 0 <= 20; peak open positions 5 <= 6.
- Min notional 5,070 IDR >= 5,000; max order 0.1500 of NAV <= 0.2. No breach, no loosened limit claimed.
- `risk.killSwitch: false`; no `liveTrading`/`realCapital` enablement key in snapshot; 28/28 orders `source: desk`. Simulated book only.

## Validation / demotion consistency
- `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`: XLE-trend-fast10-slow20; XOM-trend-fast15-slow20; XOM-trend-fast10-slow40; JPM-mean_reversion-entry1-5-period10.
- This contradicts top-level `demotions: []`: four strategy records carry `demotedAt`.
- The 0.55-Sharpe refusal ("sharpe 0.55 is below 1") belongs to `JPM-mean_reversion-entry1-5-period10`, not AAPL; AAPL-trend-fast10-slow20 has no nested `refused`, `demotedAt: null`.

Verdict: promoted-evidence ledger and refusal/demotion reporting are inconsistent; no hard limit breached, no live trading enabled.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
