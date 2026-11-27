# Standing liquidity patrol — 2026-11-27 11:42

Source: `state/business-market.json` and `state/business-snapshot.json` (date 2026-11-27). Both files were read directly; no other state was consulted.

## Tradable now (`tradable: true`, no reasons)

- Equities: AAPL, MSFT, AMZN, GOOGL, META, JPM, XOM
- ETFs: SPY, QQQ, IWM, XLK, XLE, GLD
- Indices: COMP, NDX
- FX: EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD
- Crypto spot: BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD
- Perpetual futures: BTCUSDT-PERP, ETHUSDT-PERP

## Not tradable

- **NVDA** — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"
- **CL** — "30.5% of expected sessions missing"
- **GC** — "no cached series"

These exclusions are data-integrity verdicts, not quoted spread widening.

## Spreads and liquidity

No spread, bid/ask or depth fields exist in either source file, and the files contain no prior tick to compare: no spread or liquidity change merits notice. Equities, ETFs and indices each show 10 missing sessions with longest hole 1; FX shows 6 missing sessions with longest hole 2; crypto spot and perps show 0 missing sessions. Equities/ETFs/indices/FX/crypto/perps are aged 1–2 days. Risk kill switch is `false`, trades today 0, open positions 2 (AAPL buy, GLD sell); gross 284509.0441257006 against NAV 933129.8688008938, leverage 0.30489758568258585.

## Gate reminder

Only promoted strategies may open risk. Promoted strategies in the snapshot map to GLD, IWM, AAPL and XMRUSD — all on the tradable list. This is a simulated book with no real money.
