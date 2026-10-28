# Positions Report - 2026-10-29

Date: 2026-10-29
NAV: IDR 1,146,976.29 | Cash: IDR 497,537.77 | Gross: IDR 649,438.52 | Net: IDR 649,438.52 | Leverage: 0.57
Open positions: 3 (limit 6) | Unrealised PnL total: +IDR 147,979.21 | Realised PnL: 0 | Fees paid: IDR 1,002.92 | Drawdown: 0%

## Position-by-position

1. JPM (equities) - long 0.05 units @ mark IDR 6,103,654.83
   - Value IDR 305,182.74; unrealised +IDR 225,182.74 (cost basis IDR 80,000 at IDR 1,600,000).
   - Why open: entered by the office harness ("reason: harness", source "office", order ord_mvse2ah5015), not by any desk strategy signal.
   - Promoted strategy: NONE. No promoted strategy names JPM; the AAPL-tagged research strategies are unrelated and not promoted. JPM is an orphan position.
   - Close trigger: none automated; requires manual decision/liquidation since no strategy exit rule governs it.

2. XLE (etfs) - long 0.1388 units @ mark IDR 1,239,853.17 (two fills blended)
   - Value IDR 172,127.89; unrealised -IDR 77,203.53.
   - Why open: desk targeted weight 1.00 for "desk_promoted" (reason "desk_promoted: target weight 1.00", source "desk", orders ord_mvse2akv017 + ord_mvse507r001), totalling 0.15 of NAV.
   - Promoted strategy: "desk_promoted" (id `desk_promoted`), status `promoted`, market etfs, type momentum, lookback 20, threshold 0. Caveat: promotedAt/promotedBy/metrics/validation are all null, so the promotion lineage is unrecorded even though status reads promoted.
   - Close trigger: desk target weight falls below 1.00 (momentum signal reverses), or daily-loss 5% / drawdown 25% guardrail trips.

3. XOM (equities) - long 0.0526 units @ mark IDR 3,270,224.07
   - Value IDR 172,127.89; unrealised IDR 0.00.
   - Why open: desk targeted weight 1.00 (reason "XOM-trend-fast10-slow30: target weight 1.00", source "desk", order ord_mvse508p003).
   - Promoted strategy: "XOM-trend-fast10-slow30" ("XOM 10/30 trend"), status promoted, validated by quality_assurance (thesis docs/.../thesis-2026-10-29.md, validation report validation-2026-10-29.md). Sharpe 1.5533, max drawdown 22.66%, 32 trades, OOS Sharpe 2.0548 / 18 trades.
   - Close trigger: fast10 crosses below slow30 (target weight drops to 0), or a drawdown/loss limit fires.

## Findings

- FINDING: JPM has no promoted strategy behind it. It was placed by the "harness" as an office-side test fill and is not governed by any strategy exit rule or risk model beyond the generic guards (max position 20% of NAV = IDR 200,000 would have been exceeded had it been entered at today's mark). Its mark-to-cash gain of +IDR 225,182.74 is unmanaged exposure and should be flagged to the owner / PM for reconciliation or liquidation.
- desk_promoted carries status `promoted` but null promotion metadata; confirm whether it should count as promoted for audit, even though the desk is running it at target weight 1.00.
- A second XLE fill later in the day (ord_mvse507r001, higher price) worsened the unrealised loss; position is down -IDR 77,203.53 (~45% of its value).
- No position is at the 20% single-name cap today (each ~15% of NAV or less after XLE/JPM blending); gross exposure 56.6% against a 100% limit.

Risk posture: kill switch off, 4 trades taken today (limit 20), drawdown 0%. No close triggered by guards this session.