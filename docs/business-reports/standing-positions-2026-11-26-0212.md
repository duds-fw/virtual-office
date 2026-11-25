# Standing positions patrol — 2026-11-26 02:12

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795630329885; snapshot `date` 2026-11-26. Read-only patrol. All amounts are simulated IDR. No order was placed, amended or cancelled by this patrol; every statement below comes from that snapshot.

## Book at this tick

NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10; leverage 0.3014 (30.14%). Realised P&L -63,738.22, fees paid 6,919.48, drawdown 6.66%, trades today 0. Net unrealised P&L across the book is +4,053.89. Identities reconcile: cash + net = 933,396.18 ≈ NAV; sum of position values = 281,307.46 = gross; gross / NAV = 0.30138 = `account.leverage`.

## Every open position

| Instrument | Direction | Units | Mark (IDR) | Value (IDR) | Share of NAV | Unrealised P&L (IDR) |
| --- | --- | --- | --- | --- | --- | --- |
| AAPL (equities) | buy / long | 0.02179093985297899 | 6,454,342.03 | 140,646.18 | 15.07% | -201.20 (-0.14% of 140,847.38 entry notional, `ord_mwd8hwod005`) |
| GLD (ETFs) | sell / short | 0.023709775007278763 | 5,932,628.05 | 140,661.28 | 15.07% | +4,255.09 (+2.94% of 144,916.37 combined short notional) |

Count reconciles: `account.openPositions` = 2 and `positions[]` has exactly 2 entries. No third instrument, no duplicate symbol, no unsupported position.

## What changed since the prior intake

Nothing material. Marks, sizes, NAV, cash, gross, net, leverage, drawdown and realised P&L are unchanged from the 01:42 patrol: AAPL still 6,454,342.03 / -201.20, GLD still 5,932,628.05 / +4,255.09, 28 orders and 28 fills, ledger reconciled 1:1. `decisions` still has 7 entries: 6 `skipped` (`already at target` for AAPL and both GLD strategies, `no entry signal` for XOM, IWM and XMRUSD) and 1 `refused` (CL: `data integrity: 30.7% of expected sessions missing`). `tradesToday` is 0; no demotions recorded (`demotions: []`); all seven promoted strategies retain QA stamps. The only movement is the snapshot clock itself.

## Would I close anything?

Not on this patrol. Both positions are backed by promoted strategies whose latest decisions are `skipped / already at target`, and both weights sit at the 15% target rather than at a limit. AAPL has almost fully recovered and is no longer the loser it was two intakes ago; GLD's short is profitable and inside its weight target, so there is no reason to cover it here. The only exit patterns recorded in this ledger are `target weight changed sign` reversals and orphan exits on demotion; neither applies to either holding. No live order, no live close, and no proposal to place one: any hypothetical reduction stays risk-reducing in simulation only.

Hard limits from `risk.limits`, all in bound: one instrument 20% (max 15.07%), whole book 100% gross (30.14%), leverage 2x (0.3014), max 6 open positions (2), drawdown ceiling 25% (6.66%), daily-loss ceiling 5%, max 20 daily trades (0), minimum notional 5,000, one-order cap 20%. Kill switch is off (`killSwitch: false`). Closing either lot in simulation would only reduce gross, leverage and position count further; it would not breach any of these limits.

Boundaries: simulated IDR throughout, live trading off, no external publishing. This is an evidence note, not trading advice.
