# Standing compliance patrol — 2026-11-25 05:02
Source: `state/business-snapshot.json`, generatedAt `1795582929863`.

## Orders and promoted evidence
- 28 orders; all 28 carry `riskApproval` with `warnings: []`.
- Only 2 approvals carry `backingStrategy` + `promotedAt`: `ord_mwu2xtwj001` (GLD, 1795154863611) and `ord_mwn41qbt001` (IWM, 1795066165915).
- `measured.reduceOnly`: 11 exits (`true`; two are `buy` exits), 17 risk-opening orders (`false` / `null`).
- Of the 17 risk-opening orders, only `ord_mwu2xtwj001` carries promoted evidence (the other promoted order, `ord_mwn41qbt001`, is a reduce-only exit), so **16 of 17 are missing it** — recomputed from the order records. Across all 28 orders, 26 lack promoted backing (10 exits, 16 openings).

## Desk decisions (7)
- `XOM-trend-fast10-slow30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0` — skipped: already at target.
- `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal.
- `AAPL-trend-fast10-slow20` — skipped: already at target.
- `CL-mean_reversion-entry1-period10` (CL Mean Reversion Entry1 period10) — **refused**: "data integrity: 30.7% of expected sessions missing".
- `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0-02` — skipped: already at target.

## Hard limits and kill switch
- Limits as recorded: position 0.2 NAV, gross 1, leverage 2, drawdown 0.25, daily loss 0.05, positions 6, daily trades 20, min notional 5000 IDR, max order 0.2 NAV.
- Observed: largest position 0.1501 NAV; max historical post-gross/leverage 0.7496; current gross/leverage 0.3014; drawdown 0.0666; open positions 2 (historical max 5); trades today 0 (historical max 3); smallest notional 5070.14 IDR; largest order 0.1501 NAV; worst daily change -0.0485. No breach; no limit is looser than recorded.
- `risk.killSwitch: false`. No live-trading or real-capital enablement field exists in the snapshot; 1,000,000 IDR is simulated book capital.

## Record integrity
- `refusalCount: 0` / `refusals: []` vs the recorded CL refusal: a reporting gap.
- 4 records have `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.97), `XOM-trend-fast15-slow20` (-0.24), `XOM-trend-fast10-slow40` (OOS 0.40; 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- That contradicts top-level `demotions: []`: refusal/demotion state is stranded on records; promoted strategies also retain earlier `demotedAt`.
- All 16 strategy ids verified in the file; every id referenced by orders, decisions and promotions resolves to a strategy record.

Verdict: limits and kill switch hold, but promotion evidence, refusal accounting and demotion ledger need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
