# Trade, position and cash reconciliation — business day 2026-12-02

Simulated capital only: live trading OFF, real capital OFF, nothing published externally.
Sources read: `/home/stocks/state/business-snapshot.json` (account, positions, 30 orders, 30 fills,
risk state, desk decisions), `/home/stocks/state/portfolio.json` (the ledger: cash, fees, realised
P&L, equity curve), `/home/stocks/state/business-market.json` and `/home/stocks/state/market/fx-usdidr.json`
(marks and the rate behind them). Business date 2026-12-02 (Asia/Jakarta); snapshot `generatedAt`
1796146330618.

**Provenance:** the `performance` delegate for this task was cancelled before it wrote anything, so
this reconciliation was produced by the orchestrator from the files above. Every figure below was
recomputed from the ledger rather than copied from the snapshot's own totals.

## Cash, market value, net asset value, fees

| Line | Amount (IDR) | Check |
|---|---|---|
| Capital | 1,000,000.00 | ledger `capital`, `currency: "IDR"` |
| Cash | 941,040.4630556132 | ledger `cash` |
| Market value of open positions (signed) | −2,965.4406718170794 | AAPL long − GLD short |
| **Net asset value** | **938,075.0223837962** | cash 941,040.4630556132 + net −2,965.4406718170794 = 938,075.0223837962 ✓ |
| Gross exposure (absolute) | 286,763.2323974654 | \|141,898.89586282417\| + \|144,864.33653464125\| = 286,763.2323974654 ✓ |
| Leverage | 0.3056932820455606 | 286,763.2323974654 ÷ 938,075.0223837962 ✓ |
| Realised P&L | −55,532.756126851484 | replayed from the 30 fills ✓ |
| Fees paid | 7,495.76908287916 | replayed from the 30 fills ✓ |
| Drawdown | 6.192497761620383% | (1,000,000 − 938,075.0223837962) ÷ 1,000,000 ✓ |
| Open positions | 2 | AAPL, GLD |
| Refusals | 0 | `refusals: []`, `refusalCount: 0` |

The full P&L bridge closes to the last decimal:

```
1,000,000.00  capital
−   55,532.76  realised P&L
−    7,495.77  fees (20 bps one way, charged on every fill)
+    1,103.55  unrealised on the open legs (1,051.52 + 52.03)
=  938,075.02  NAV
```

## Positions and their market value

| Symbol | Market | Side | Units | Avg entry (IDR) | Mark (IDR) | Value (IDR) | % of NAV | Unrealised (IDR) |
|---|---|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.02179093985297899 | 6,463,575.25 | 6,511,830 | 141,898.89586282417 | 15.13% | +1,051.5163548705377 |
| GLD | etfs | sell | 0.023709775007278763 | 6,112,093.755795173 | 6,109,899.25 | 144,864.33653464125 | 15.44% | +52.03123865572943 |
| | | | | | | **286,763.2323974654** | **30.57%** | **+1,103.55** |

The marks are current, not stale: AAPL's last close is 354.00 USD and GLD's 332.15 USD (both bars to
2026-11-30, 305 bars, both `tradable`, no gaps in `business-market.json`), and the marks are exactly
those closes at the cached rate of **18,395 IDR/USD** (`fx-usdidr.json`, fetched 2026-12-01):
354.00 × 18,395 = 6,511,830 and 332.15 × 18,395 = 6,109,899.25. Both instruments are USD-quoted, so
the office's marks are a converted figure, not a quote in the owner's currency.

## Does every order have a matching fill?

Yes — and the match is exact on every field.

- 30 orders, 30 fills, 30 distinct `orderId` values. No order without a fill; no fill without an order.
- All 30 orders carry `status: "filled"`. There is no partially filled, pending or rejected order.
- Every order has exactly one fill (no order was split across fills).
- On all 30 pairs the fill agrees with the order on `symbol`, `side`, `units` (exact to 1e-12),
  `priceIdr`, `notionalIdr` (units × price, to within 1e-6 IDR) and `at`/`createdAt`.
- All 30 orders came from the desk (`source: "desk"`); there is no manual or imported order in the window.
- The window runs from the first fill on 2026-11-01 19:14Z (XLE buy) to the last on 2026-11-29 05:52Z
  (XMRUSD sell). Nothing has traded since 2026-11-29; today's five desk decisions were all `skipped`
  (already at target ×3, no entry signal ×2), so `tradesToday` is 0 of 20.

## Where the record does not add up

The book's own arithmetic does not disagree with itself anywhere. The four items below are the
places where the *record* is ambiguous or incomplete rather than wrong.

**F1 — Every fill and both positions are tagged `currency: "USD"` on a rupiah book.** All 30 fills
carry `currency: "USD"` and both position records carry the same tag, while every amount field in
those records is rupiah (`priceIdr`, `notionalIdr`, `valueIdr`) and the ledger itself declares
`currency: "IDR"`. The tag is the instrument's quote currency; the amounts are the owner's currency.
Nothing disagrees numerically — 6,511,830 IDR is 354.00 USD at 18,395 — but a reader of the record
alone cannot tell which of the two the tag refers to, and a reader who assumes the amount is dollars
is wrong by a factor of 18,395. Carried from `compliance-2026-12-01`.

**F2 — 26 of 30 orders carry no typed backing-strategy evidence.** All 30 orders carry
`riskApproval.measured` and a `warnings` array, so every one was measured against the limits before
it was written. Only 4 carry a typed `riskApproval.backingStrategy` block together with
`strategyId`/`strategyPromotedAt` (`ord_mx1fabgw005`, `ord_mwzyf3aa003`, `ord_mwu2xtwj001`,
`ord_mwn41qbt001`). The other 26 name the standing only in the free-text `reason` field, so for
those the snapshot does not itself prove which promotion authorised the trade. Carried from
`compliance-2026-12-01`; unchanged in this window.

**F3 — The FX rate used for the marks is one UTC day older than the business date.** The marks are
built from `fx-usdidr.json`, which is cached for the UTC day and dated 2026-12-01, while the
business day is 2026-12-02 (the cache refreshes on the UTC roll-over, about 07:00 Jakarta). The
marks are therefore current with the last close at the rate of the previous day's fetch. Nothing
in the record contradicts anything; it is a vintage worth naming, and it will resolve itself on the
next rate refresh.

**F4 — The equity curve repeats, by design, and the daily-loss reference sits two points back.**
The curve's last four entries are 2026-11-29 and 2026-11-30 (both NAV 940,758.4814400584, gross
285,082.9950898056) and 2026-12-01 and 2026-12-02 (both NAV 938,075.0223837962, gross
286,763.2323974654). The pairs are identical because no fill has occurred since 2026-11-29 and the
marks moved only once, when the market data refreshed on 2026-12-01 (gross 285,083.00 → 286,763.23).
Consequence: the daily-loss measurement compares today's NAV with the last curve point at least one
day old — 940,758.48 on 2026-11-30 — which is 4.71 percentage points of headroom on the 5% daily-loss
limit.

**F5 — Gross and net tell opposite stories, and both are correct.** Gross is 30.57% of NAV while net
is −0.32% of NAV: an AAPL long of 141,898.90 against a GLD short of 144,864.34. The book is close to
market-neutral while carrying a third of NAV in notional. No limit is close to binding — the nearest
exposure limit is the 20% single-instrument cap on GLD, with 42,750.67 IDR (4.56 points) of room.

## Verdict

The book reconciles. An independent replay of all 30 fills against the ledger's own rules
(20 bps one way on every fill; average-cost matching; closes realised at the difference between
entry and exit) reproduces cash 941,040.4630556132, fees 7,495.76908287916, realised P&L
−55,532.7561268515 and both open positions with their average entry prices — every difference 0.00.
Every order has exactly one matching fill on every field, there are no orphan records on either side
of the order/fill pair, and no order was refused.

Nothing in the reconciliation needs an owner decision. The two carried gaps (F1, F2) are record
completeness issues that the standing compliance patrol owns; the risk position itself is reported
separately in `risk-2026-12-02.md`.
