# Standing intelligence — 2026-11-27 12:32

Sources: `state/business-snapshot.json`, `state/business-market.json` (both dated 2026-11-27).

## Largest recorded moves

| Instrument | Market | maxMovePct (at) | ret20d | ret1d |
| --- | --- | --- | --- | --- |
| NVDA | equities | 0.31482514140046214 (2026-11-23) | -0.30680657442659476 | -0.03912987514480615 |
| SOLUSDT | crypto | 0.2439788389252402 (2025-03-02) | -0.2119161211583268 | 0.007946643961969757 |
| XMRUSD | xmr | 0.2334296218487395 (2026-02-05) | -0.25102712258360205 | -0.11531099553372914 |
| ETHUSDT-PERP | futures | 0.21898858651816977 (2025-05-08) | -0.24515206364103603 | -0.0016373287306860052 |
| ETHUSDT | crypto | 0.2188050422116823 (2025-05-08) | -0.2451544890493017 | -0.001654210852804927 |
| MSFT | equities | 0.15506734265376143 (2026-07-30) | -0.0773620082484322 | -0.012496724648781599 |

NVDA's move exceeds its `maxMoveLimitPct` of 0.3; the market file marks it `tradable: false` ("move of 31.5% on 2026-11-23 is beyond what a stocks can do"). XMRUSD carries the largest one-day return above (-0.11531099553372914).

## Standing positions (snapshot, `openPositions`: 2)

- AAPL (equities), side buy — value IDR 142524.4814954122; unrealised P&L IDR 1677.1019874585725.
- GLD (etfs), side sell — value IDR 142806.70860589834; unrealised P&L IDR 2109.6591673986636.

## Change since last report

No prior standing intelligence report exists in `docs/business-reports` for comparison. Single most notable current-state fact: both standing positions are backed by strategies the snapshot marks `promoted` — `AAPL-trend-fast10-slow20` and `GLD-momentum-lookback30-threshold0`.

This is a simulated book with no real money. Only promoted strategies may open risk.
