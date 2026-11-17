# Daily reconciliation — 2026-11-17

**Verdict: reconciled** — 21 orders match 21 fills 1:1, and cash + market value = NAV with a zero residual.

Source: `state/business-snapshot.json` (`generatedAt` 1794874997443). All figures IDR, 2 decimals. Arithmetic was checked on the raw doubles, not the rounded display values.

## Components

| Component | IDR | Note |
|---|---:|---|
| Starting capital | 1,000,000.00 | `capital.amount` |
| NAV | 938,368.55 | −6.16% vs capital |
| Cash | 655,926.73 | 69.90% of NAV |
| Gross market value | 282,441.81 | = net (no shorts) |
| Net market value | 282,441.81 | 30.10% of NAV; leverage 0.301 |
| Realised P&L | −57,186.75 | closed round trips only |
| Unrealised P&L | +796.91 | AAPL only |
| Fees paid | −5,241.61 | 20 bp × 2,620,807.14 turnover |
| Drawdown | 6.16% | watermark = start capital; limit 25% |

## Open positions

| Symbol | Units | Price (IDR) | Value (IDR) | Unrealised (IDR) | % of NAV |
|---|---:|---:|---:|---:|---:|
| AAPL | 0.02179094 | 6,500,146.15 | 141,644.29 | +796.91 | 15.09% |
| XOM | 0.04523739 | 3,112,414.55 | 140,797.52 | 0.00 | 15.00% |

## Order / fill match

- Orders 21, fills 21. Every order is `status: filled`; every fill names an existing `orderId`.
- No order without a fill. No fill without an order. No duplicate order ids, no reused fill ids.
- Symbol, side, units and price agree in all 21 pairs, including the two reversal pairs (AAPL 11-09 sell→buy, GLD 11-07 buy→sell) and the orphan exits (GLD buy, NVDA sell).
- Netting all fills reproduces the book exactly: AAPL 0.02179094 and XOM 0.04523739 open; NVDA, GLD, IWM and XLE net to 0.00000000. No position exists without fills behind it.

## Arithmetic check

- Cash + market value: 655,926.730678453 + 282,441.814880374 = 938,368.545558827 = NAV. **Residual 0.00** (exactly 0 in decimal).
- Sum of position values: 141,644.293790223 + 140,797.521090151 = 282,441.814880374 vs gross 282,441.814880374. **Residual 0.00** (3×10⁻¹¹, floating-point noise).
- P&L chain: 1,000,000.00 − 57,186.75 + 796.91 − 5,241.61 = 938,368.55 = NAV.
- Rounding: displayed to 2 dp; a residual passes if |residual| ≤ 0.01 IDR. Both residuals are far inside that.

## Findings

1. No break. The book, the ledger and the P&L chain all close.
2. XOM's mark is its own entry price (3,112,414.55, the newest fill), so its zero unrealised is a property of the mark, not a market observation. AAPL is marked above its 6,463,575.25 entry, hence the +796.91.
3. Drawdown uses the 1,000,000.00 start capital as watermark, not a running NAV peak — correct here for a book that has never been above start, worth re-checking once it is.
4. Caveat on the brief's "21 orders today": the 21 are the whole retained ledger, spanning more than a day. The file reports `tradesToday` 0 and the newest fill is ~2.66 days before `generatedAt`. Counting them as today's trades would breach `maxDailyTrades` 20; the record says 0.
5. Limits: AAPL 15.09% and XOM 15.00% (< 20%), gross 30.10% (< 100%), leverage 0.301 (< 2), drawdown 6.16% (< 25%). `killSwitch` false. No breach.
