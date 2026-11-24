# Standing Liquidity Patrol — 2026-11-24 11:42

**Scope and result.** This patrol covered the interval between scheduled intakes using only `/home/stocks/state/business-market.json` (date 2026-11-24, generatedAt 1795491729718) and `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795491729749). No spread or liquidity change was measurable. This is a control finding, not a clean bill of health: the two sources do not carry the fields required to measure either quantity.

**Instruments and integrity verdicts.** The market file lists 29 instruments. Twenty-seven are marked `tradable: true` with empty `reasons`. Two are excluded as untradable: `CL` has 114 bars, 51 missing sessions (30.9% of expected sessions missing), and `GC` has 0 bars with reason `no cached series`. The top-level `gaps` array is empty. Those verdicts were read as current; no earlier file version was used for comparison, so no change in tradability or data completeness can be asserted from this patrol.

**Orders and fills.** The snapshot account shows NAV IDR 929,940.53, cash IDR 933,411.28, gross IDR 275,514.44 and 2 open positions; all amounts are simulated IDR. The ledger contains 28 orders, every one with `type: "market"` and `status: "filled"`, matched by 28 fill records. Each fill carries one `priceIdr` and no second price. No trade is identified here.

**Control finding.** There is no market-making simulation in these files. A `grep` for `bid`, `ask`, `spread`, `depth` and `volume` returned no matches in either source. Market data supplies last price and return fields (`ret1d`, `ret5d`, `ret20d`); returns were not substituted for spreads. With no bid/ask pair, depth or volume, and no evolving quote series, neither a spread level nor a liquidity change can be computed or compared. Any numerical spread or liquidity claim from this patrol would be invented.

**Conclusion.** Report a data-capture gap for liquidity monitoring, not a market event. No spread or liquidity change merits notice because none can be measured; the missing quote/depth data does.
