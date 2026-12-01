# Standing execution-book patrol — 2026-12-02 01:51

Source: `/home/stocks/state/business-snapshot.json` (snapshot `date` 2026-12-02, `generatedAt` 1796151076547). Account NAV **938,075.0223837962 IDR** (`account.nav`). Simulated capital, no live broker.

## Open positions (2 of `maxOpenPositions` 6)

| Symbol | Side | Quantity | Market value (IDR) | % of NAV | Unrealised P&L (IDR) | Standing strategy | Status |
|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 141,898.89586282417 | 15.13% | +1,051.5163548705377 | `AAPL-trend-fast10-slow20` | promoted |
| GLD | sell | 0.023709775007278763 | 144,864.33653464125 | 15.44% | +52.03123865572943 | `GLD-momentum-lookback30-threshold0` | promoted |

Newest order per symbol names the strategy: AAPL buy `ord_mwd8hwme001` (reason `AAPL-trend-fast10-slow20: target weight 1.00`, createdAt 1794468977581); GLD sell `ord_mwu2xtwj001` (reason `GLD-momentum-lookback30-threshold0: target weight -1.00`, createdAt 1795487567779). Both strategy records read `"status": "promoted"` and both were re-promoted in the latest `promotions` batch (1796147530370 / 1796147530418). GLD is also covered by `GLD-momentum-lookback30-threshold0-02` (promoted), skipped as "already at target".

## What I would close: nothing

- **AAPL** (long 141,898.90 IDR, 15.13% of NAV) — no close. Strategy promoted, no demotion recorded; 4.87pp under `risk.limits.maxPositionPct` 0.2 (20% of NAV); its order's `riskApproval` shows `postPositionPctOfNav` 0.15004710648749103, `warnings: []`. 0.02179093985297899 × 6,511,830 = 141,898.89586282417 = `valueIdr`.
- **GLD** (short 144,864.34 IDR, 15.44% of NAV) — no close. Both GLD strategies promoted; larger of the two but 4.56pp under the 20% limit (77% of it); its order shows `postPositionPctOfNav` 0.15, `warnings: []`. 0.023709775007278763 × 6,109,899.25 = 144,864.33653464125 = `valueIdr`.
- **Suspect data?** No close reason: the two values sum to `account.gross` 286,763.2323974654, and /938,075.02 = 0.3056932820455606 = `account.leverage`. Caveat: positions have no entry-price or cost-basis field, so unrealised P&L cannot be recomputed from the snapshot. All 30 orders are `status: "filled"` — no resting order.

## VERDICT

**HOLD EVERYTHING** — both positions are backed by promoted strategies, both sit under the 20% of NAV single-instrument limit, and the numbers reconcile.

## Observation

All 30 `fills` carry `"currency": "USD"` while the same records price in `priceIdr` and the book reports in IDR (`capital.currency` "IDR"); `positions` carry no currency field at all. Newest fill `fil_mx1fabgw006` (XMRUSD sell, at 1795931569040 = 2026-11-29T05:52:49Z) is 2d 12h 58m older than the snapshot generation (2026-12-01T18:51:16Z) — no fill for ~2.5 days.
