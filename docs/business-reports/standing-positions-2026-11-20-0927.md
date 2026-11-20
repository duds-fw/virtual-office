# Standing Positions Patrol — 2026-11-20 09:27

**Role:** Trading Execution (trader)
**Date:** 2026-11-20
**Sole evidence source:** `/home/stocks/state/business-snapshot.json` (snapshot `generatedAt` 1795138030697, `date` 2026-11-20)

## Summary

The book has **one** open position. `account.openPositions` is `1` and the `positions[]` array contains a single entry. No order was placed during this patrol. Nothing in the snapshot constitutes a close signal: there is no stop/target breach and no failed integrity verdict recorded for the open position.

- `risk.tradesToday` = **0** (limit `maxDailyTrades` = 20).
- `risk.killSwitch` = `false`.
- Account drawdown 6.6456% against `maxDrawdownPct` ceiling 25% — not breached.
- No field named `integrity`, `verdict`, `stop`, `stopLoss`, `takeProfit`, or `breach` appears anywhere in the snapshot. The only `failed` strings are backtest qualification notes on strategy metrics, not a verdict on any live position.

## Open positions

| Symbol | Side | Size (units) | Mark value (IDR) | Unrealised P&L (IDR) | Verdict |
|--------|------|--------------|------------------|----------------------|---------|
| AAPL | buy | 0.02179093985297899 | 140194.67657608434 | -652.7029318692911 | **HOLD — no close warranted** |

### AAPL — HOLD (no close warranted)

- Position (snapshot `positions[0]`, lines 21–27): `symbol` AAPL, `side` buy, `units` 0.02179093985297899, mark `priceIdr` 6433622.3, `valueIdr` 140194.67657608434, `unrealisedPnlIdr` -652.7029318692911 (a loss of ~0.46% against mark value).
- Origin: buy order `ord_mwd8hwod005` ("AAPL-trend-fast10-slow20: target weight 1.00"), `status` filled at 6463575.25 IDR (lines 210–221); matching fill `fil_mwd8hwod006`, same units and price (lines 807–815). The current mark 6433622.3 is slightly below entry, which explains the small unrealised loss.
- No close trigger present: the snapshot records no stop or target level for the position and no integrity verdict of any kind. The only AAPL decision in `decisions[]` is `action: "skipped"`, `reason: "already at target"` (lines 2228–2233) — the strategy explicitly did not signal a change.
- Limits not breached: position is 15.0% of NAV against `maxPositionPct` 0.2 (20%); gross exposure 0.1502 against `maxGrossExposurePct` 1; leverage 0.1502 against `maxLeverage` 2; open positions 1 against `maxOpenPositions` 6; `tradesToday` 0 against `maxDailyTrades` 20.

**Conclusion:** On the evidence in this snapshot, nothing has changed for AAPL and no close is warranted. No order was placed.

## Audit note

This report uses only `business-snapshot.json` as evidence. No external signal, price feed, or board state was consulted, and no order was placed or claim made about a looser limit than the values recorded above.
