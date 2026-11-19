# Standing Positions — 2026-11-19 12:40

**Paper only.** Simulated trading, no live orders, no real capital, no external publishing.
Source: `state/business-snapshot.json` (date 2026-11-19, generatedAt 1795063088079).

## Account

- NAV **IDR 933,314.11** | cash IDR 653,164.74 | gross/net IDR 280,149.37 | leverage 0.30
- Realised PnL IDR -60,151.40 | fees IDR 5,797.36 | drawdown 6.67% | open positions 2
- Risk: kill switch off, `tradesToday` 0, max position 20% of NAV, max daily trades 20.

## Open positions

| Symbol | Dir | Units | Entry (IDR) | Last mark (IDR) | Mkt value (IDR) | % NAV | Unrealised PnL (IDR) | Backing promoted strategy |
|---|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179094 | 6,463,575.25 | 6,429,747.61 | 140,110.24 | 15.01% | -737.14 | `AAPL-trend-fast10-slow20` (promoted 2026-11-19, QA) |
| IWM | buy | 0.02848748 | 4,915,812.55 | 4,915,812.55 | 140,039.13 | 15.01% | 0.00 | `IWM-mean_reversion-entry1-5-period10` (promoted 2026-11-19, QA) |

Entry prices are not carried in the `positions` block; they are taken from the matching fills
(`fil_mwd8hwod006` for AAPL, `fil_mwlnh9en004` for IWM). Marks are the `priceIdr` values in `positions`.

## Close / exit triggers (as stated in the snapshot)

- **AAPL** — strategy `AAPL-trend-fast10-slow20`, type `trend`, params fast 10 / slow 20: exit is the
  strategy's crossover exit (10/20 crossover reversal on AAPL). **No price level for the exit is
  stated in the data.** Metrics for the promoted candidate: sharpe 1.151, max drawdown 0.1237.
- **IWM** — strategy `IWM-mean_reversion-entry1-5-period10`, type `mean_reversion`, params period 10 /
  entry 1.5: exit is the mean-reversion exit (price reverting back to its 10-period mean, entered at
  1.5 units of deviation). **No price level for the exit is stated in the data.** Metrics: sharpe 1.627,
  max drawdown 0.0437.

## Orders placed today (2026-11-19)

- **None.** No order in `orders` has a `createdAt` on 2026-11-19; `risk.tradesToday` = 0.
- Today's desk run produced two **skipped** decisions: `IWM-mean_reversion-entry1-5-period10` (IWM) and
  `AAPL-trend-fast10-slow20` (AAPL), both reason "already at target". No refusals (`refusals` empty,
  `refusalCount` 0).
- Most recent order on the book is older: `ord_mwlnh9en003`, IWM buy 0.02848748 @ IDR 4,915,812.55,
  status **filled** (created 2026-11-18). All other orders in the array are historical and filled.

## Orphans (position whose strategy is not promoted)

- **None.** Both open positions are backed by strategies whose `status` is `promoted`
  (both re-validated by QA on 2026-11-19). Earlier orphans (XOM / GLD / NVDA strategies) were already
  exited — their orders carry the reason "orphan exit: strategy ... is not promoted".

## Desk call

- **Nothing to close now.** Both positions sit at target weight under a currently promoted strategy,
  both are inside the 20% per-position limit, the drawdown (6.67%) is far under the 25% ceiling and
  the kill switch is off; the only exit that is due is the AAPL 10/20 trend crossover and it has not
  triggered. No change since the last recorded desk action (the 2026-11-18 IWM fill).
