# Standing Liquidity & Spread Patrol — 2026-11-17 23:18

**Verdict: UNCHANGED — CLEAR.** No spread or liquidity change since the 22:09 patrol.

## Snapshot values relied on
- Market file `state/business-market.json`, date 2026-11-17, `generatedAt` 1794928661218.
- Account file `state/business-snapshot.json`, `generatedAt` 1794928661238.
- NAV **933,848.32 IDR**; cash 793,483.94; gross = net = 140,364.38 (leverage 0.150); drawdownPct 6.62%; realised PnL −60,151.40; fees 5,517.28.
- Open positions: **1** — AAPL long, 140,364.38 IDR notional (15.0% of NAV), unrealised −483.00 IDR. AAPL is `tradable: true` with fresh data (`to` 2026-11-16, `ageDays` 1).
- Orders: 23 recorded, all `status: filled`; no working or pending order. `risk.tradesToday` = 1; `killSwitch` false. No new position was opened by this patrol.

## Data caveat (standing, unchanged)
`business-market.json` carries **no bid/ask, spread, depth or volume fields at all**. Spread and liquidity therefore cannot be compared numerically between patrols; the only observable proxies are the `tradable` flag, `bars` coverage, `missingSessions`, `longestHole` and `ageDays`. Any spread claim from this feed would be unsupported.

## Items that still merit notice (all pre-existing, unchanged since 22:09)
- **CL** (futures/commodity, alphavantage): `tradable: false` — 109 bars, 49 missing sessions (31.0% of expected), longest hole 3. Only a `research`-status strategy (`CL-mean_reversion-entry1-period10`) references CL, so no promoted strategy is blocked.
- **GC** (futures/commodity, alphavantage): `tradable: false` — `no cached series`, 0 bars. No strategy references GC.
- **COMP / NDX** (indices): `tradable: true` but `ageDays` 4, data ending 2026-11-13 while equity/ETF series run to 2026-11-16. Index quotes lag the rest of the book.
- Remaining 24 instruments (equities, ETFs, FX, crypto, perps) are `tradable: true` with `ageDays` 1 and `reasons: []`; FX carries `missingSessions` 6 / `longestHole` 2, which is the normal Frankfurter weekend cadence.

Live trading and real capital are OFF. Nothing in this report asserts a limit; the risk engine's configured limits (single instrument 20% of NAV, book 100% of NAV, leverage 2x, drawdown 25%, daily loss 5%, max 6 open positions, 20 trades/day, one order 20% of NAV) were read from `risk.limits` and are unchanged, and none of them is currently approached by the single AAPL position.
