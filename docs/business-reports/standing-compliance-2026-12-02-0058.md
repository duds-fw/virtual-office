# Standing compliance patrol - 2026-12-02

Sources: state/business-snapshot.json (2026-12-02, generatedAt 1796147799212) and business-config.js (RISK, DATA_INTEGRITY, MARKETS). Simulated trading only: no real capital, no live broker. NAV 938,075.02 IDR, capital 1,000,000 IDR.

## 1. Limit headroom (snapshot vs RISK)

| Limit (config key) | Current | Limit | Result |
|---|---|---|---|
| maxPositionPct, one instrument | GLD 15.44% of NAV (144,864.34 IDR); AAPL 15.13% | 20% of NAV | PASS, 4.56 pp free |
| maxGrossExposurePct, whole book | 30.57% (286,763.23 IDR) | 100% of NAV | PASS, 69.43 pp free |
| maxLeverage | 0.306x notional/NAV | 2x | PASS, 1.69x free |
| maxDrawdownPct | 6.19% peak-to-trough | 25% | PASS, 18.81 pp free |
| maxDailyLossPct | -0.00006% (newest dailyChangePct) | 5% of NAV | PASS |
| maxOpenPositions | 2 (AAPL, GLD) | 6 | PASS, 4 free |
| maxDailyTrades | 0 | 20 | PASS, 20 free |
| maxOrderNotionalPct, one order | 15.01% (ord_mvy7m2pa007, NVDA buy) | 20% of NAV | PASS, 4.99 pp free |
| minNotionalIdr, floor | 5,070.14 IDR smallest | 5,000 IDR | PASS |

dailyChangePct is recorded only on non-reduce-only approvals (the newest approval, ord_mx1fabgw005, carries none), so -0.00006% is the newest figure on file.

## 2. Order review

30 orders: 30 filled, 0 refused (refusals [], refusalCount 0), so the desk gave no refusal reason. All 30 carry a riskApproval; none exceeds a limit. The desk declined 5 strategy decisions today: "already at target" (3), "no entry signal" (2).

- ord_mw0eheuq001, GLD buy, 152,374.02 IDR: largest notional on file (15.51% of the 982,240.37 IDR NAV it was measured against), inside the 20% cap, but its riskApproval records no backingStrategy.
- 26 of 30 approvals record no backingStrategy; the 4 that do (ord_mx1fabgw005, ord_mwzyf3aa003, ord_mwu2xtwj001, ord_mwlnh9en003) each name a strategy listed as promoted.
- 4 of the 26 are orphan exits whose own reason says the strategy is not promoted: IWM ord_mwq1q9c9009, XOM ord_mwk6t684001, GLD ord_mwe95qfj003, NVDA ord_mwe95qen001.
- No order is on a symbol outside the tradable universe (all order symbols are in MARKETS); DATA_INTEGRITY is thresholds only and the snapshot has no per-series verdict, so no order can be flagged on integrity grounds.

## 3. Observations

- Currency: all 30 fills tag "currency": "USD" while their money fields are priceIdr; the book reports in IDR.
- Backing promoted strategy in the approval: 4 of 30 orders.
- Kill switch: risk.killSwitch = false; open positions 2 <= 6; trades today 0 <= 20.
- No order is dated 2026-12-02 (newest createdAt 1795931569040), consistent with tradesToday 0.
- ord_mvy7m2kv001 (XLE buy, createdAt 1793560499599) predates the only recorded promotion of XLE-trend-fast10-slow20 (promotedAt 1793847294308).

## 4. Verdict

CLEAR on every hard limit in RISK (section 1); 30 of 30 orders filled, 0 refused; anomaly: 26 of 30 approvals record no backingStrategy, largest order ord_mw0eheuq001 (GLD buy, 152,374.02 IDR).

## 5. Review addendum - per-series data-integrity verdict

Added at review by the orchestrator, not by the delegate, and sourced from /home/stocks/state/business-market.json. The snapshot carries no per-series verdict, so section 2 could not name an order on a non-tradable instrument; the office's verdict file says 26 of 29 instruments are tradable today and 3 failed: NVDA ("move of 31.5% on 2026-11-23 is beyond what a stocks can do" - 31.48% against the 30% stocks ceiling), CL ("31.4% of expected sessions missing"), GC ("no cached series").

- NVDA is the only instrument in the order history that failed the verdict when this patrol ran: 3 filled orders, all placed before the 2026-11-23 session that caused the failure - ord_mvy7m2pa007 buy 150,000.00 IDR (2026-11-01), ord_mw4fm4wv009 buy 7,769.75 IDR (2026-11-06), ord_mwe95qen001 sell 135,009.24 IDR (2026-11-13). No open NVDA position, so there was no live exposure.
- No order in the file is on CL or GC.

Update, 2026-12-02 02:41 (after this patrol was written): the owner answered dec_ielai - the stocks ceiling is now conditional on corroboration - and the office implements that rule (close inside its own session's range, session volume at least 2x its trailing median). NVDA's 2026-11-23 move carries 6.58x its trailing median volume with both closes inside their ranges, so it is corroborated and NVDA is tradable as of the 02:41 refresh. CL and GC are still refused, for the reasons above. The desk still refuses new orders on an untradable instrument, and no promoted strategy stands behind NVDA, so no risk-opening NVDA order can be placed.
