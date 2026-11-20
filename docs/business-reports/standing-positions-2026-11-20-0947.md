# Standing Positions — patrol 2026-11-20 09:47

Source: `state/business-snapshot.json` (generatedAt 1795139230709). File-only check between intakes; no order placed.

## Open positions: 1

| Symbol | Side | Size (units) | Mark value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|---|
| AAPL | buy (long) | 0.02179093985297899 | 140,194.68 | -652.70 |

Mark price 6,433,622.30 IDR vs fill 6,463,575.25 (fil_mwd8hwod006 buy) — small unrealised loss. Account: NAV 933,543.73, gross 140,194.68, leverage 0.15, drawdown 6.65%, realizedPnL -59,725.28, tradesToday 0.

## Verdicts

**AAPL — HOLD; nothing changed, no close warranted.**

- No stop/target field on the position (only symbol/market/side/units/price/value/unrealised P&L) — no breach to act on.
- Strategy `AAPL-trend-fast10-slow20`: status `promoted`, validation `pass` (QA, out-of-sample Sharpe 1.67). The file's only `fail` verdict is `XOM-trend-fast30-slow40` (demoted/flat), not AAPL.
- Latest AAPL decision: `skipped — already at target`; no exit signal.
- tradesToday 0, killSwitch false, all limits within bounds (pos 15%<=20%, lev 0.15<=2, DD 6.65%<=25%).
