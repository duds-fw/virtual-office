# Standing Liquidity Patrol — 2026-11-24 19:52

**Scope.** Inter-intake patrol of the standing market-making book. Sources read in full: `/home/stocks/state/business-market.json` (integrity verdicts) and `/home/stocks/state/business-snapshot.json` (account, orders, fills). Both files are dated 2026-11-24 and come from the same intake (epoch ms 1795521129736 / 1795521129755). Amounts are simulated IDR, not market quotes.

## Result

No spread or liquidity change is measurable from the available data, and no figure is reported because none can be substantiated.

## What was checked

- **Instruments and integrity verdicts.** 29 instruments in the market file; 26 carry `tradable: true`. Three are excluded:
  - **NVDA** — `tradable: false`: the 31.5% move on 2026-11-23 breaches its 0.3 limit (`maxMovePct` 0.3148 over 301 bars; `ret1d` +31.48%, `ret20d` −23.59%).
  - **CL** — `tradable: false`: 114 bars, 51 missing sessions (30.9% of expected sessions).
  - **GC** — `tradable: false`: 0 bars, no cached series.

  These verdicts are unchanged; no new integrity failure appeared this tick.

- **Order book and fills.** Counted exactly from the current snapshot: **28 orders and 28 fills**, every order `type: "market"` with a single `priceIdr` per fill. A prior patrol's figure of 25 was incorrect — the current file shows 28. No order is resting, so there is no live two-sided quote to inspect.

## Control finding

There is no simulation mechanism for market making in this system. Every ledger order is `type="market"` with one fill price; neither source contains a bid, ask, mid, spread, quoted depth or volume field. A bid–ask spread — and therefore any change in it — cannot be measured or inferred. Price-change fields (`ret1d`, `ret5d`, `ret20d`) are returns, not liquidity measures, and were deliberately not substituted as a proxy. Inventing a spread number would be a control breach, so the absence is recorded rather than estimated. No individual trade is named in this report.

**Open question.** A spread/liquidity trend becomes reportable only if an intake starts emitting bid/ask and depth, or a quoting mechanism is introduced. Until then this patrol is a control check of instrument integrity and order types, not a liquidity measurement.
