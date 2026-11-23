# Reconciliation — 2026-11-23 (finance operations)

Source: `state/business-snapshot.json`, generatedAt 1795392729482 (2026-11-23, ~05:47Z). Prior:
`standing-reconciliation-2026-11-23-0300.md` (03:00) — same cash/NAV/positions, but no order-fill
check and no fee derivation. Arithmetic on the snapshot only, no external prices. Tolerance **IDR 0.01**.

## 1. Account

| Metric | IDR |
|---|---|
| Cash | 928,351.29 |
| Market value, gross (both sides) | 271,052.81 |
| Net signed exposure (long − short) | 1,602.98 |
| **NAV** | **929,954.26** |
| Fees paid | 6,909.34 |
| Realised P&L | −63,738.22 |
| Unrealised P&L | +601.83 |
| Drawdown | 7.00% of the 1,000,000 capital |
| Leverage (gross/NAV) | 0.29x (limit 2.0x) |

## 2. Positions (2 open; `openPositions` = 2 ✓)

| Symbol | Side | Units | Price (IDR) | Value (IDR) | Unrealised |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,256,173.28 | 136,327.90 | −4,519.48 |
| GLD | sell | 0.022847996072243058 | 5,896,574.81 | 134,724.92 | +5,121.31 |
| | | | | **271,052.81** | **+601.83** |

units × price reproduces each `valueIdr` (to 1e-6). Open-long cost 140,847.38; open-short proceeds
139,846.23. Both match a promoted strategy's target (AAPL +1.00, GLD −1.00): neither is an orphan.

## 3. Orders vs fills

- **Orders 27, fills 27.** All 27 orders carry `status: "filled"`.
- Key `fill.orderId → order.id` is 1:1, complete, no duplicates. **Unmatched orders: 0. Unmatched fills: 0.**
- Every fill repeats its order's symbol, side, units and price; `units × price` reproduced for three
  pairs (ord_mwq1q9c9009, ord_mwd8hwme003, ord_mwokutsg007) and matches `notionalIdr`.
- Net units from fills reconcile to the book: AAPL +0.02179094 (long), GLD −0.02284800 (short),
  IWM / XOM / XLE / NVDA 0.00 (flat). No position is unexplained by the fill history.
- Last fill 1795243670217 is 41.4 h before the snapshot ⇒ `tradesToday: 0` is consistent;
  `decisions` holds 4 skips, no pending orders, `refusals` empty.

## 4. Does cash + market value equal NAV?

**No — and this is the one structural break in the record.**

| Identity | Value (IDR) | Difference vs NAV |
|---|---|---|
| cash + gross market value | 928,351.29 + 271,052.81 = 1,199,404.10 | **+269,449.84** |
| cash + net signed exposure | 928,351.29 + 1,602.98 = 929,954.26 | **0.00** (1.2e-10) |

The 269,449.84 is exactly 2 × the GLD short market value (2 × 134,724.92 = 269,449.836). Cause: the
short's proceeds already sit in cash, so booking its market value again as an asset counts it twice;
NAV subtracts it once, as a liability. Cash + *gross* market value overstates NAV by **28.97%**.

## 5. Fees and P&L — both re-derived, both close

- **Fees:** Σ `notionalIdr` over 27 orders = 3,454,670.15; × 0.002 = 6,909.3403 = reported 6,909.34 (agrees < 0.01). Flat 20 bps of gross notional; a round trip ≈ 0.4%.
- **Realised P&L:** cash − capital + open-long cost − open-short proceeds + fees = −71,648.71 + 140,847.38 − 139,846.23 + 6,909.34 = **−63,738.22** (diff 3e-10).
- **Total:** NAV − capital = realised + unrealised − fees = −63,738.22 + 601.83 − 6,909.34 = **−70,045.74** (diff 3e-10); drawdown 7.00% is this over capital.
- Fee drag: 6,909.34 is 10.8% of the 63,738.22 realised loss.

## 6. Findings — where the record does not add up

**F1 — 269,449.84 (structural, largest).** Cash + gross market value exceeds NAV by 269,449.84 (28.97%), explained in §4 by the short double-count; `account.net` is net exposure, not profit. No money is missing: cash, NAV and both positions close exactly under signed-net.

**F2 — 5 records (material).** `validation.result: "pass"` survives on strategies whose own
`refused` block (2026-11-23T00:12:09Z) fails them:
- XLE-trend-fast10-slow20 — OOS Sharpe −0.75 (floor 0.5)
- XOM-trend-fast15-slow20 — OOS −0.10
- XOM-trend-fast10-slow40 — OOS 0.32, and 24 trades (floor 30)
- IWM-mean_reversion-entry1-5-period10 — OOS −0.01
- JPM-mean_reversion-entry1-5-period10 — Sharpe 0.41 (floor 1), OOS 0.09
All five are `status: "research"` with `demotedAt` set, so no order flowed from them — but pass and
refuse contradict each other, and the stale `result` is the field a naive reader trusts.

**F3 — 4 of 5 numbers.** JPM-mean_reversion-entry1-5-period10 `validation.notes` claims Sharpe
1.007, OOS 1.623, 64 trades, 14 OOS trades; `metrics` give 0.407, 0.094, 67, 15.

**F4 — +0.133 / +0.447.** AAPL-trend-fast10-slow20 `notes` claim Sharpe 1.1509 and OOS 1.6435;
`metrics` give 1.0178 and 1.1966. Verdict unchanged (both above floor); promotion at 1795392729211.

**F5 — +3.** XOM-trend-fast10-slow30 promotion reason says "13 OOS trades";
`metrics.outOfSample.trades` = 16.

**F6 — 48 duplicates.** `promotions` holds 50 entries for 2 strategies, one pair appended every
600 s. No P&L effect; it inflates the audit log and any count taken from it.

## 7. Not measurable from this snapshot

- **Per-fill fees:** fills carry no fee field, so the 20 bps rate is verified in aggregate only;
  per-trade attribution carries up to 6,909.34 of unallocated cost.
- **Marks:** prices exist only as snapshot `priceIdr`; no independent source, so values are checked
  for internal consistency, not against a market.
- **Cash provenance:** no deposit/withdrawal ledger; cash is taken as reported.

**Verdict:** 2 positions, 27/27 fills matched, NAV identity closes to 0.00. The only unreconciled
figure is the 269,449.84 gross-vs-net gap, which is an accounting convention, not a loss. The
material defects (F2–F6) are in the strategy validation records, not in the money.
