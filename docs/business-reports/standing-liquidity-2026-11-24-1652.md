# Standing market-making patrol — 2026-11-24 16:52

**Verdict: no spread or liquidity change is measurable from the current inputs.** That is a control finding, not a clean bill of health. Neither source contains spread, bid, ask, depth or volume, and there is no market-making simulation mechanism in this office: every ledger order is `type: market` with a single price per fill. There is no quoted two-sided market to patrol and no earlier spread to compare against. The returns carried in the market file are price-bar statistics; they are not a spread and are not substituted as a proxy.

## What was checked

Read `/home/stocks/state/business-market.json` (dated 2026-11-24, generatedAt 1795510329719) and `/home/stocks/state/business-snapshot.json` (dated 2026-11-24, generatedAt 1795510329757). Every instrument's integrity verdict and tradable flag was inspected, every order and fill record was counted, and every order type was checked. No other source was used.

## Universe and integrity verdicts

The universe is **29 instruments, 26 tradable** — not 27, which was last tick's figure. Three are excluded:

- **NVDA — new exclusion this intake.** `tradable: false` because a 31.5% move on 2026-11-23 exceeds its 0.3 stocks limit: `maxMovePct` 0.3148 on 301 bars, `ret1d` +31.48%, `ret20d` -23.59%.
- **CL — long-standing exclusion.** 114 bars, 51 missing sessions, 30.9% of expected sessions missing.
- **GC — long-standing exclusion.** 0 bars, no cached series.

The market file reports `gaps: []`. The exclusion set changed this intake (NVDA added), so the tradable count fell by one; that is a data-integrity change, not a liquidity observation.

## Ledger

The current snapshot holds exactly **28 orders and 28 fills**, all `type: market`, all filled, one price per fill. An earlier patrol's figure of 25 is stale. Two positions remain open. All amounts are simulated IDR; no individual trade is named in this patrol.

## Notice

No spread widening, tightening or depth change can be recorded: the required fields do not exist in the available data. To make this patrol measurable, a source carrying bid, ask, depth or volume — or an actual market-making simulator with two-sided quotes — would be required. Until then each tick should continue to record the absence explicitly rather than report a numeric spread.
