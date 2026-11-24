# Standing Liquidity Patrol — 2026-11-24 10:22

## Outcome

No spread or liquidity change was measurable at this patrol. Neither the market file nor the snapshot contains a bid, ask, spread, depth or volume field, and there is no market-making simulation: every ledger order is `type=market` with a single fill price. This is recorded as a control finding, not a measured result — no spread figure is substituted from returns or price changes.

## What was checked

- Instruments present: 29 in `/home/stocks/state/business-market.json` (date 2026-11-24) — 8 equities, 6 ETFs, 2 indices, 5 FX, 3 crypto spot, 1 XMR, 4 futures.
- Integrity verdicts: 27 `tradable: true`, 2 `tradable: false`. CL (alphavantage commodity future) has 113 bars, 49 missing sessions, reason "30.2% of expected sessions missing". GC (alphavantage) has 0 bars, reason "no cached series". Both are untradable integrity failures and were excluded from any consideration of executable liquidity. Remaining series: 300 bars (equities/ETFs/indices), 305 (FX), 721 (XMR), 1013 (crypto/perp), with 0–10 missing sessions and data ages 1–4 days.
- Order ledger: 27 orders in `/home/stocks/state/business-snapshot.json`, all `type: "market"`, all `status: "filled"`, with 27 matching fills each carrying exactly one `priceIdr`. Neither source has a bid/ask pair, quoted size, book depth or traded volume.

## Control finding

A spread requires a two-sided quote. With one price per fill and no depth or volume fields, neither a bid–ask spread nor a change in quoted liquidity can be computed or compared between intakes. The 1-day, 5-day and 20-day returns and max-move figures in the market file describe price movement, not market microstructure, and are not used as a proxy.

## Account context (simulated IDR)

NAV 929,954.26; cash 928,351.29; gross 271,052.81; leverage 0.291; drawdown 7.0%; 2 open positions; realised P&L −63,738.22; fees 6,909.34. Kill-switch off, 0 trades today. All amounts are simulated IDR.

## Notice

None. No spread or liquidity change was observable; CL and GC remain the only standing integrity exceptions.
