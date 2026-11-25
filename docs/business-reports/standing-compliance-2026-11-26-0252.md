# Standing Compliance Patrol — 2026-11-26

**Scope:** broker-dealer compliance review of `state/business-snapshot.json` (generated 2026-11-26).

## Account & risk posture
- NAV IDR 933,396.19; cash IDR 933,411.28; gross exposure IDR 281,307.46; leverage 0.30x.
- Drawdown 6.66% vs 25% ceiling; open positions 2 vs 6 limit; trades today 0.
- Kill switch off. No limit breach recorded.

## Positions
- AAPL (equities) long 0.0218 units, ~IDR 140,646, unrealised −IDR 201.20.
- GLD (etfs) short 0.0237 units, ~IDR 140,661, unrealised +IDR 4,255.09.
- Both ~15% of NAV; within 20% max position cap.

## Orders
- 28 orders in snapshot, all filled; every `riskApproval.warnings` array empty.
- Orphan exits executed (reduce-only) for IWM, XOM, GLD, NVDA where the backing strategy was not promoted — orderly unwind, no naked residual.
- Near-limit event: two orders on 2026-11-18 recorded `dailyChangePct` −4.85%, just under the 5% daily-loss ceiling (`maxDailyLossPct` 0.05). No breach, but flagged for monitoring.

## Refusals / notable
- Top-level `refusals`: [] (refusalCount 0). One decision-level refusal: `CL-mean_reversion-entry1-period10` refused to trade — "data integrity: 30.7% of expected sessions missing." The strategy remains promoted on prior validation; the desk correctly blocked new entries on incomplete data. Compliance endorses the block; recommend no re-entry until data backfill is verified.
- No order refused for risk reasons.

## Strategy governance
- Promoted: XOM 10/30, IWM MR 1.5σ, GLD momentum (threshold 0 and +2%), CL MR entry1, AAPL 10/20, XMRUSD MR entry2.
- Demoted/research: XLE 10/20 (OOS Sharpe −0.97), XOM 10/40 (OOS Sharpe 0.40, 24 trades), NVDA MR (Sharpe 0.57, OOS −0.63), JPM MR (Sharpe 0.89) — all demoted by desk re-measurement with documented failures. Demotions logged; no live exposure retained beyond orphan exits.

## Verdict
Clear. No compliance violation, no refused order on risk grounds, no limit breach. One data-integrity refusal (CL) endorsed; one near-miss on daily loss (−4.85% vs 5%) to monitor. Kill switch remains off.