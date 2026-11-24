# Standing Liquidity Patrol — 2026-11-24 18:32

**Result:** No spread or liquidity change was measurable from the current files. This is a control finding: the data does not support a spread observation, so no spread number, widening/narrowing claim, or liquidity-change verdict is asserted.

**Scope and integrity.** I checked all 29 instrument entries in `/home/stocks/state/business-market.json` (lines 4–663) and their data-integrity verdicts. 26 are `tradable: true` with empty `reasons`. Three are excluded: NVDA has `tradable: false` because a 31.5% move on 2026-11-23 exceeds its 0.3 limit (`maxMovePct` 0.31482514140046214; 301 bars; `ret1d` +31.4825%; `ret20d` -23.58796%); CL has 114 bars and 51 missing sessions, with the reason “30.9% of expected sessions missing”; GC has 0 bars and reason “no cached series.” No tradable verdict was inferred from an instrument name.

**Ledger evidence.** From `/home/stocks/state/business-snapshot.json`: account NAV is IDR 928,144.2502530223, cash IDR 933,411.2827094197, with 2 open positions. Amounts are simulated IDR. The current ledger contains exactly 28 orders and 28 fills (checked by counting `ord_` and `fil_` ids), not 25. All 28 orders are `type: "market"` and `status: "filled"`; each fill carries one `priceIdr`. No individual trade is discussed in this report.

**Why no spread result.** Searches of both source files found no `spread`, `bid`, `ask`, `depth` or `volume` fields. With market orders and one price per fill, there is no quote pair from which to compute a spread and no depth or volume series from which to measure liquidity between intakes. Returns in the market file are data-integrity inputs, not liquidity proxies, and were not substituted for a spread. Therefore the correct patrol outcome is: unavailable/control finding — no measurable spread or liquidity change. This does not assert that liquidity was stable; it records that the available data cannot settle the question.

**Sources checked.** `/home/stocks/state/business-market.json:4-663`; `/home/stocks/state/business-snapshot.json:8-17`, `:39-872`, `:873-1182`.
