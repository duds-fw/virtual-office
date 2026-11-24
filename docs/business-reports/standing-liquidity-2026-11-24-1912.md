# Standing Liquidity Patrol — 2026-11-24 19:12

**Scope.** Inter-intake patrol between scheduled data intakes. Sources read: `/home/stocks/state/business-market.json` (date 2026-11-24, `generatedAt` 1795518729755) and `/home/stocks/state/business-snapshot.json` (date 2026-11-24, `generatedAt` 1795518729773). No other source was used. All amounts are simulated IDR.

**Control finding (material).** There is no market-making simulation in this environment. Every ledger order in the snapshot is `type: "market"`, and each fill carries a single `priceIdr`. Neither source exposes a bid, ask, spread, depth or volume field. A spread — and therefore any change in spread or liquidity — is **not measurable** and is not reported here. Returns (`ret1d`, `ret5d`, `ret20d`) are price moves, not a spread proxy, and were not substituted. This is a data-availability limitation, not evidence that spreads are stable.

**Instrument universe and integrity.** 29 instruments; 26 tradable, 3 excluded:

- **NVDA** — `tradable: false`; 301 bars; `maxMovePct` 0.3148 on 2026-11-23 against a 0.3 limit (`ret1d` +31.48%, `ret20d` -23.59%); reason: "move of 31.5% on 2026-11-23 is beyond what a stocks can do".
- **CL** — `tradable: false`; 114 bars, 51 missing sessions, longest hole 3; reason: "30.9% of expected sessions missing".
- **GC** — `tradable: false`; 0 bars, reason: "no cached series".

The market file's `gaps` array is empty. All remaining 26 instruments carry `tradable: true` with empty `reasons`.

**Ledger check.** The current snapshot holds **28 orders and 28 fills**; a prior patrol's figure of 25 is stale. All 28 orders are `type: "market"` and `status: "filled"`, and each fill maps one-to-one to an order by `orderId` with matching units and price. Account: NAV 928,144.25, cash 933,411.28, gross 282,488.57, net -5,267.03, leverage 0.3044, fees paid 6,919.48, drawdown 7.19%, 2 open positions, kill switch off.

**Verdict.** Instruments, data-integrity verdicts, order types and fill mapping were checked. No spread or liquidity change was measurable from the available data, so no notice-worthy change can be asserted. This patrol remains a data-availability check until a source supplies bid/ask or depth.
