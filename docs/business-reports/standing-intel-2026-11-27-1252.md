# Standing intelligence — 2026-11-27 12:52

Sources: `state/business-market.json`, `state/business-snapshot.json` (both dated 2026-11-27), compared with `standing-intel-2026-11-27-1232.md`.

## Largest recorded moves

| Instrument | Market | maxMovePct (at) | ret20d | ret1d |
| --- | --- | --- | --- | --- |
| NVDA | equities | 0.31482514140046214 (2026-11-23) | -0.30680657442659476 | -0.03912987514480615 |
| SOLUSDT | crypto | 0.2439788389252402 (2025-03-02) | -0.2119161211583268 | 0.007946643961969757 |
| XMRUSD | xmr | 0.2334296218487395 (2026-02-05) | -0.25102712258360205 | -0.11531099553372914 |
| ETHUSDT-PERP | futures | 0.21898858651816977 (2025-05-08) | -0.24515206364103603 | -0.0016373287306860052 |
| ETHUSDT | crypto | 0.2188050422116823 (2025-05-08) | -0.2451544890493017 | -0.001654210852804927 |
| MSFT | equities | 0.15506734265376143 (2026-07-30) | -0.0773620082484322 | -0.012496724648781599 |

NVDA's move exceeds its `maxMoveLimitPct` of 0.3 and the market file marks it `tradable: false`. XMRUSD carries the largest one-day return, -0.11531099553372914.

## Standing positions (snapshot `openPositions`: 2)

- AAPL (equities), side buy — value IDR 142524.4814954122; unrealised P&L IDR 1677.1019874585725.
- GLD (etfs), side sell — value IDR 142806.70860589834; unrealised P&L IDR 2109.6591673986636.

## One change since the 12:32 note

The strategy backing the GLD short was re-promoted this tick: `promotions` records `GLD-momentum-lookback30-threshold0` at 1795755129732, versus 1795753929738 in the earlier batch, on a re-measured 303-bar record with out-of-sample Sharpe 1.6295783863197273 over 26 out-of-sample trades. Both position values and all quoted market returns match the 12:32 note exactly.

This is a simulated book with no real money. Only promoted strategies may open risk.
