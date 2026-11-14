# Standing Positions — 2026-11-14 08:30

Source: `/home/stocks/state/business-snapshot.json` (`date` "2026-11-14", `generatedAt` 1794616098242 ≈ 00:28 UTC / 08:28 UTC+8). Read-only; no order placed by this patrol.

## Open positions — 1 (`account.openPositions` = 1)

- **AAPL** (equities, `positions[0].side` "buy"): `units` 0.02179094 @ `priceIdr` 6,477,624.64 → `valueIdr` 141,153.53 IDR = **15.05% of NAV** (derived: `valueIdr` ÷ `account.nav` 938,159.38; equals `account.leverage` 0.15046); `unrealisedPnlIdr` **+306.15 IDR**.
- Strategy behind it: **AAPL-trend-fast10-slow20** — the opening order `orders[].id` `ord_mwd8hwod005` carries `reason` "AAPL-trend-fast10-slow20: target weight 1.00", and that strategy's `status` is "promoted" (`promotedAt` 1794261845411, `demotedAt` null).

Account (`account.*`): `cash` 797,005.85, `gross` 141,153.53, `realizedPnl` **-57,186.75 IDR (loss)**, `feesPaid` 4,960.02, `drawdownPct` 6.18% against `risk.limits.maxDrawdownPct` 0.25; `risk.killSwitch` false; `risk.tradesToday` 0.

## What I would close — recommendation only

**Nothing.** (a) The sole position sits behind a promoted strategy and is at target: `decisions[]` AAPL-trend-fast10-slow20 `action` "skipped", `reason` "already at target", and `unrealisedPnlIdr` is positive. (b) The other promoted strategies — IWM-mean_reversion-entry1-5-period10 and JPM-mean_reversion-entry1-5-period10 (`strategies[].status` "promoted") — hold no position; `decisions[]` gives both `action` "skipped", `reason` "no entry signal". (c) No orphan exposure remains: the GLD/NVDA orphan exits are `status` "filled".

## Change vs prior patrol

**Nothing has changed** since `standing-positions-2026-11-13-1608.md` (latest prior report): same single AAPL position (units, price, value, unrealised P&L), same NAV/cash/gross/leverage/drawdown/realised P&L, same three desk decisions, same promoted set (IWM, JPM, AAPL). `promotions` [] and `demotions` [] in this snapshot.

## Orders

**Today (2026-11-14): none** — `risk.tradesToday` is 0 and no `orders[].createdAt` reaches 2026-11-14 (latest `createdAt` 1794530555407 = 2026-11-13).

Most recent `orders[]` entries, all `status` "filled" with `riskApproval.warnings` []: 2026-11-13 — GLD buy 0.02130507 (`ord_mwe95qfj003`, `reason` "orphan exit: strategy \"GLD-momentum-lookback30-threshold0\" is not promoted") and NVDA sell 0.04275769 (`ord_mwe95qen001`, `reason` "orphan exit: strategy \"NVDA-mean_reversion-entry1-period20\" is not promoted"); 2026-11-12 — AAPL buy 0.02179094 (`ord_mwd8hwod005`) and AAPL sell 0.02280383 (`ord_mwd8hwme003`, `reason` "target weight changed sign").

**Rejected orders: none present** — all 20 entries in `orders[]` are `status` "filled" (each has a matching `fills[]` record); the snapshot has no rejected-order field. Documented limits unchanged: `risk.limits` maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5000, maxOrderNotionalPct 0.2.
