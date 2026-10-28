# Positions Report - 2026-10-28

Date: 2026-10-28
NAV: IDR 1,000,000 | Cash: IDR 1,000,000 | Gross: 0 | Net: 0 | Leverage: 0

## Summary

No open positions. `account.openPositions = 0`, `positions = []`.

## Position-by-position

None. Nothing to report.

## Why no positions are open

- Data integrity: the planned XOM entry for strategy `XOM-trend-fast10-slow30`
  was refused at decision time ("data integrity: gap of 5.2% on 2026-04-01").
  See `decisions[0]` in the snapshot.
- Kill switch: off. Risk limits: no breach indicated (drawdown 0%, daily loss 0%).

## Promoted strategies (context)

- `XOM-trend-fast10-slow30` ("XOM 10/30 trend") - status `promoted`,
  validated by quality_assurance (promotion evidence:
  `docs/business-reports/validation-2026-10-28.md`).
  Sharpe 1.6685 (OOS 2.7786), max drawdown 22.66% (headroom 2.34 pp).
  No position opened because the only entry attempt was refused.

## Risk posture

No exposure: gross 0, net 0, leverage 0. All single-position limits headroom
fully available. Max open positions: 6. Max gross exposure: 100% of NAV.
Positions limit (`maxPositionPct` 20%) would allow up to IDR 200,000 per name.

## What would close a position

A position closes when:
- The promoted strategy's exit rule triggers (trend break on fast/slow
  crossover for `XOM-trend-fast10-slow30`), or
- A stop-loss / kill-switch event fires, or
- Data-integrity failure on the held symbol, or
- Drawdown reaches the 25% absolute / 5% daily-loss limit.

## Findings

None of the "no promoted strategy behind an open position" kind - there are
no open positions at all.
