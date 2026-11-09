# Standing liquidity — 2026-11-10 05:31

Sources: `state/business-market.json` (generatedAt 1794259683782, date 2026-11-10) and `state/business-snapshot.json` (generatedAt 1794259683854). Prior patrol: `standing-market-making-2026-11-10-0320.md` (same files at generatedAt 1794251883) and `standing-liquidity-2026-11-09-2225.md` (last report under this filename). Live trading and real capital remain OFF; no order was placed, modified or simulated.

## 1. Liquidity and spread picture

There is no measurable spread. The market cache carries **no bid/ask, depth, quote, volume or spread field** — the only liquidity-ish key is the top-level `gaps` array, which is **empty**. Liquidity is therefore inferred from freshness and calendar integrity, exactly as before.

| Group | n | Tradable | Freshness / integrity |
|---|---|---|---|
| Nasdaq equities (8) | 8 | 8 | last bar 2026-11-06, age 4d, 10 missing sessions, longest hole 1 |
| Nasdaq ETFs (6) | 6 | 6 | same |
| Nasdaq indices (2) | 2 | 2 | same |
| FX (5) | 5 | 5 | last bar 2026-11-06, age 4d, 6 missing sessions, longest hole 2 |
| Crypto spot (3) | 3 | 3 | last bar 2026-11-09, age 1d, 0 missing, complete |
| Crypto perps (2) | 2 | 2 | last bar 2026-11-09, age 1d, 0 missing, complete |
| Alphavantage futures (2) | 0 | 0 | CL and GC excluded (section 2) |

**26 of 28 tradable — unchanged.** No instrument breaches its `maxMoveLimitPct`; no flat run exceeds 1 bar.

**Movement since 03:20 (only one, and it is a mark refresh, not a liquidity change):** the 2026-11-09 crypto bar was re-stamped. BTCUSDT 74,754.01 → 74,860.01 (+0.14%), ETHUSDT 2,124.29 → 2,128.75 (+0.21%), SOLUSDT 86.61 → 86.39 (−0.25%), BTCUSDT-PERP 74,726.10 → 74,834.20, ETHUSDT-PERP 2,123.52 → 2,127.83. Nasdaq and FX rows are byte-identical to the 03:20 patrol.

**Perp-spot basis (the only spread proxy this feed allows), perp minus spot:**
- BTC: −3.45 bp (was −3.73 bp at 03:15, −4.60 bp on 2026-11-09 22:25) — discount narrowing.
- ETH: −4.32 bp (was −3.63 bp at 03:15, −4.49 bp on 2026-11-09 22:25) — discount widening by 0.7 bp.

Both are sub-5 bp and sub-0.05% moves on a daily bar; neither is a widening of a tradable quote.

**Account liquidity is ample and unchanged:** NAV 942,086.59 IDR; cash 803,751.66 (85.32%); gross 425,638.53 (45.18%); net 138,334.93 (14.68%); leverage 0.4518 vs 2.00 cap; drawdown 5.79% vs 25%; 14 orders all `filled` against 14 fills (no resting or partial); 3 open positions (XOM, NVDA, GLD) all on tradable rows; `tradesToday` 0; kill switch off.

## 2. Untradable or suspicious instruments

- **CL** (futures, alphavantage, USD) — untradable: last bar 2026-11-03 is **7 days old**, 31.0% of expected sessions missing (45 of 145), longest hole 3. Staleness ticked from 6d (2026-11-09 22:25) to 7d, in line with the calendar. It will reach 8 days on 2026-11-11 if the provider does not refresh. Not held, so no liquidity impact; no quote, hedge or order permitted. Its `assetClass` is still mislabelled `"crypto"` for a crude-oil contract.
- **GC** (futures, alphavantage, USD) — untradable: `"no cached series"` (bars=0), and still missing `assetClass`/`from`/`to`/`last`. Unheld, no impact.
- **Nothing new.** No symbol changed tradability, no new gap appeared, no provider routing changed (nasdaq 16, frankfurter 5, binance 3, binance_perp 2, alphavantage 2).
- Carried, not new: the 21 nasdaq/FX rows are still 4 days stale (last bar Friday 2026-11-06; the Monday 11-09 session is not in the cache), so marks on XOM and NVDA remain stale reads rather than live ones.

## 3. The one thing that would change the market-maker's action

**A tradable market row gaining a bid/ask or depth field with a spread above ~10 bp on XOM or NVDA** — the two live longs, 29.93% of NAV of gross long equity, marks already 4 days stale. That is the one input that would force me to change action: quoting either name wider, or trimming a long, instead of holding. Nothing in the current state does: CL and GC are unheld, the feed has no quotes to widen, the perp basis is sub-5 bp and tightening on BTC, and the book sits inside every limit with 85% cash.

Secondary trigger, only if CL stays unrefreshed past 2026-11-11: mark CL inactive in candidate generation rather than letting it re-enter as a tradable instrument.

**Verdict: clear — no spread or liquidity change meriting notice.** No instrument changed state; no orders placed, modified or simulated; no file under `state/` or any code file touched.
