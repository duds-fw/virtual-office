# Standing positions patrol — 2026-11-24 23:26

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795533729801 (23:22 UTC+8); snapshot `date` remains 2026-11-24. Read-only patrol between scheduled intakes. All amounts are simulated IDR. No order was placed, amended or cancelled by this patrol; every statement below comes from that snapshot.

## Book at this tick

NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044 (30.44%). Realised P&L -63,738.22, fees paid 6,919.48, drawdown 7.19%, trades today 1. Net unrealised P&L across the book is -1,198.04. Identities reconcile: cash + net = 928,144.25 = NAV; sum of position values = 282,488.57 = gross; gross / NAV = 0.3043584761 = `account.leverage`.

## Every open position

| Instrument | Direction | Units | Mark (IDR) | Value (IDR) | Share of NAV | Unrealised P&L (IDR) |
| --- | --- | --- | --- | --- | --- | --- |
| AAPL (equities) | buy / long | 0.02179093985297899 | 6,360,935.76 | 138,610.77 | 14.93% | -2,236.61 (-1.59% of 140,847.38 entry notional, `ord_mwd8hwod005`) |
| GLD (ETFs) | sell / short | 0.023709775007278763 | 6,068,290.44 | 143,877.80 | 15.50% | +1,038.57 (+0.72% of 144,916.37 combined short notional) |

Count reconciles: `account.openPositions` = 2 and `positions[]` has exactly 2 entries. No third instrument, no duplicate symbol, no unsupported position.

## What changed since the prior intake

One book event, not a flat book: the GLD short was increased. Order `ord_mwu2xtwj001` / fill `fil_mwu2xtwj002` sold 0.0008617789350357057 GLD at 5,883,337.14 for 5,070.14 notional, stamped 1795487567779, reason `GLD-momentum-lookback30-threshold0: target weight -1.00` (promoted strategy, no risk warnings). Current GLD size equals the original lot 0.022847996072243058 (`ord_mwokutrj005`) plus that add lot exactly. AAPL size is unchanged from its entry lot. Marks moved to 6,360,935.76 (AAPL) and 6,068,290.44 (GLD); AAPL's unrealised loss narrowed, while the enlarged GLD short remains profitable. No position was closed.

Order/fill ledger: 28 orders and 28 fills, reconciled 1:1 on `orderId`; all 28 orders carry `status: filled`, none open, partial or cancelled. The newest order/fill pair is the GLD add above; no further order appears after it. This tick's `decisions` list has 7 entries: 6 `skipped` (`already at target` for AAPL and both GLD strategies, `no entry signal` for XOM, IWM and XMRUSD) and 1 `refused` (CL: `data integrity: 30.9% of expected sessions missing`). No decision says `placed`. Note a snapshot discrepancy: top-level `refusals` is empty and `refusalCount` is 0 although the CL decision is `refused`; nothing was opened for CL either way. AAPL and GLD backing strategies are `promoted` with fresh QA stamps; nothing is demoted or orphaned.

## Would I close anything?

Not on this patrol. Both open positions are backed by promoted strategies whose latest decisions are `skipped / already at target`, and both weights sit near the 15% target rather than at a limit. The only loser, AAPL, is down 2,236.61 with mark below its 6,463,575.25 entry; if a purely simulated risk reduction were required, AAPL is the one lot I would revisit — but only on a `target weight changed sign` reversal or a demotion/orphan exit, the two exit patterns recorded in this same ledger. GLD's short is profitable and inside its weight target, so there is no reason to cover it here. No live order, no live close, and no proposal to place one: any hypothetical reduction stays risk-reducing in simulation only.

Hard limits from `risk.limits`, all in bound: one instrument 20% (max 15.50% GLD), whole book 100% gross (30.44%), leverage 2x (0.3044), max 6 open positions (2), drawdown ceiling 25% (7.19%), daily-loss ceiling 5%, max 20 daily trades (1), minimum notional 5,000 (smallest order 5,070.14), one-order cap 20%. Kill switch is off (`killSwitch: false`). Closing the AAPL lot in simulation would only reduce gross, leverage and position count further; it would not breach any of these limits.

Boundaries: simulated IDR throughout, live trading off, no external publishing. This is an evidence note, not trading advice.
