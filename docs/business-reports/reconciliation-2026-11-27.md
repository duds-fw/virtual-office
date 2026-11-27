# Reconciliation — 2026-11-27

**Source:** `/home/stocks/state/business-snapshot.json` (`date` 2026-11-27, `generatedAt` 1795738329997)
**Scope:** cash, positions, market value, NAV, fees; order↔fill matching; per-order notional arithmetic.
**Starting capital:** 1,000,000 IDR (`.capital.amount`).

> The Virtual Stockbroker Company trades **simulated capital only**. It is not a licensed broker, holds no client money, and must not present itself as one. Every figure below is a simulation result.

## 1. Headline figures

| Figure | Value (IDR) | Source |
|---|---|---|
| Cash | 933,411.2827094197 | `.account.cash` |
| Gross position value | 284,509.0441257006 | `.account.gross` |
| Net position value | −281.41390852595214 | `.account.net` |
| **NAV** | **933,129.8688008938** | `.account.nav` |
| Realised P&L | −63,738.22499143033 | `.account.realizedPnl` |
| Fees paid | 6,919.480564493683 | `.account.feesPaid` |
| Unrealised P&L (open positions) | +3,787.5743568174 | sum of `positions[].unrealisedPnlIdr` |
| Drawdown | 6.687% | `.account.drawdownPct` |
| Leverage (gross ÷ NAV) | 0.304898x | `.account.leverage` |
| Open positions | 2 | `.account.openPositions` |

**NAV = cash + net position value**

```
933,411.2827094197 + (−281.41390852595214) = 933,129.8688008938   ✓ (Δ 1e-13)
```

Gross = sum of absolute position values; net = long minus short:

```
142,113.81510858733 (AAPL) + 142,395.22901711328 (GLD) = 284,509.0441257006   ✓
142,113.81510858733 − 142,395.22901711328            =   −281.41390852595214  ✓
284,509.0441257006 ÷ 933,129.8688008938 = 0.304897585682586 = leverage        ✓
```

**Loss bridge: 1,000,000 → 933,129.87**

```
  1,000,000.0000000000
−  63,738.2249914303    realised P&L
−   6,919.4805644937    fees paid
+   3,787.5743568174    unrealised P&L on the two open positions
= 933,129.8688008934    vs stated NAV 933,129.8688008938   (Δ 4e-10 IDR)
```

Drawdown = (1,000,000 − 933,129.8688) ÷ 1,000,000 = 0.0668701311991062 ✓. The peak NAV in the order history is 1,000,000 (`.riskApproval.measured.nav` at `ord_mvy7m2kv001`), so the capital is the drawdown peak, not an arbitrary reference.

## 2. Positions

| Symbol | Side | Units | Price (IDR) | Value (IDR) | % of NAV | Unrealised (IDR) |
|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.81510858733 | 15.2298% | +1,266.4356006336873 |
| GLD | **sell** | 0.023709775007278763 | 6,005,760.45 | 142,395.22901711328 | 15.2600% | +2,521.138756183727 |

`.positions[]` carries **no `pctOfNav` field**; the column above is `valueIdr ÷ NAV` computed here (AAPL 142,113.8151 ÷ 933,129.8688 = 0.152298; GLD 142,395.2290 ÷ 933,129.8688 = 0.152600; sum 0.304898 = leverage ✓).

Value = units × price: 0.02179093985297899 × 6,521,692.78 = 142,113.8151 ✓; 0.023709775007278763 × 6,005,760.45 = 142,395.2290 ✓.

Unrealised ties to the fills: AAPL 0.02179093985297899 × (6,521,692.78 − 6,463,575.25) = 1,266.4356 ✓ (entry = the `ord_mwd8hwod005` fill). GLD is a net **short**: 0.023709775007278763 × (6,112,093.76 − 6,005,760.45) = 2,521.1388 ✓, where 6,112,093.76 is the weighted-average entry of the two open short lots (`ord_mwokutrj005` 147,336.0558 + `ord_mwu2xtwj001` 5,070.1360, over 0.023709775007278763 units).

Positions tie to the order flow. Netting every fill per symbol: AAPL (0.022803830513232964 + 0.02179093985297899 − 0.022803830513232964) = 0.02179093985297899 ✓; GLD (0.06700034990111469 bought − 0.09071012490839346 sold) = −0.02370977500727877, i.e. a net short ✓; IWM, XOM, NVDA and XLE all net to zero ✓.

## 3. Fees

`feesPaid` is exactly 20 bp of traded notional:

```
Σ buys  1,759,704.75948646453
Σ sells 1,700,035.52276037751
total notional 3,459,740.28224684204 × 0.002 = 6,919.48056449368408
stated feesPaid                                        6,919.480564493683    (Δ 1e-12)
```

## 4. Orders ↔ fills

- **Orders: 28.** All carry `status: "filled"` — none rejected, cancelled or open.
- **Fills: 28.**
- **Every order has exactly one fill and every fill has exactly one order.** The 28 `fills[].orderId` values are the same set as the 28 `orders[].id` values: no duplicates, no orphan fill, no order without a fill. (Both lists run `ord_mwu2xtwj001 … ord_mvy7m2kv001` in identical order.)
- Each fill matches its order on symbol, side, units and price — checked on all 28 — and `fills[].at` equals the order's `createdAt`.
- Fills carry no notional and no fee field, so the notional check in §5 is done on the order; the fill units/price cross-check confirms the same notional.

## 5. Per-order notional arithmetic

`notionalIdr` = units × price on all 28 orders. The first three:

```
ord_mwu2xtwj001  0.0008617789350357057 × 5,883,337.14 =   5,070.136014965214 ✓
ord_mwq1q9c9009  0.02898414701193864  × 4,686,468.43 = 135,833.28994192928  ✓
ord_mwokutsg007  0.02898414701193864  × 4,824,921.42 = 139,846.23175833176 ✓
```

The remaining 25 agree the same way, including the four orders booked at a fixed 150,000 notional (units solved from the price):

```
ord_mvy7m2kv001  0.11804303905864737 × 1,270,722.96 = 150,000.0000 ✓
ord_mvy7m2mj003  0.04414084696868619 × 3,398,213.00 = 150,000.0000 ✓
ord_mvy7m2nz005  0.02323169822611302 × 6,456,695.44 = 150,000.0000 ✓
ord_mvy7m2pa007  0.04038982405632569 × 3,713,806.72 = 150,000.0000 ✓
```

`riskApproval.measured.orderNotionalIdr` equals `notionalIdr` on all 28 orders — the figure the risk engine approved is the figure that was booked.

## 6. Cash movement vs orders — **NOT RUN** (no cash ledger in the snapshot)

The snapshot contains **no cash ledger**: no cash-transaction list, no running cash balance, no per-order cash posting. `.account.cash` is a single point-in-time number. A tie-out of cash against a ledger therefore cannot be performed and is marked **NOT RUN** — it is not claimed to have passed.

What was run instead, an independent derivation that needs no ledger:

```
  1,000,000.0000000000   capital
+ 1,700,035.52276037751   proceeds from 13 sell fills
− 1,759,704.75948646453   cost of 15 buy fills
−     6,919.48056449368   fees (0.2% of notional)
= 933,411.28270941930  vs stated cash 933,411.2827094197   (Δ 4e-10 IDR)
```

The implied cash movement agrees with the booked cash, but this is a derivation, not a ledger tie-out: the snapshot cannot rule out a cash posting that never passed through an order.

## 7. Realised P&L recomputed from the fills

Realised P&L recomputed lot-by-lot (FIFO) from the 28 fills:

```
AAPL  +6,081.2856      IWM  −1,950.9700
GLD   −4,262.2661      XOM  −22,251.9929
XLE  −18,593.7453      NVDA −22,760.5234
total −63,738.2121   vs stated −63,738.22499143033   (Δ 0.013 IDR, hand-arithmetic rounding)
```

The stated realised P&L is consistent with the fills.

## 8. Risk and refusal record

`.refusals` is empty and `.refusalCount` is 0: nothing was refused on this snapshot, and all 28 orders carry `riskApproval.warnings: []`. `.risk.limits` is identical to the office's own limits — one instrument 20% of NAV, whole book 100% of NAV, leverage 2x, drawdown 25%, a day may not lose 5%, at most 6 open positions, 20 trades a day, one order 20% of NAV — plus one tighter floor, `minNotionalIdr: 5000`. Observed usage stayed inside them: largest single position 15.01% of NAV, largest single order 15.01% of NAV, largest gross 74.96% of NAV, largest leverage 74.96%, at most 5 open positions, worst measured daily change −4.85%, at most 3 trades in a day, smallest order 5,070.14 IDR (above the 5,000 floor).

## 9. Findings

1. **The book reconciles.** Cash, gross, net, NAV, leverage, drawdown, fees, the loss bridge, both position valuations, the order↔fill matching and all 28 per-order notionals agree with the snapshot to within 1e-9 relative. No figure disagrees with another.
2. **NOT RUN — cash vs ledger.** No cash ledger exists in the snapshot (§6). The derived cash movement matches, but the ledger check itself cannot be performed.
3. **NOT RUN — per-order fees.** No fee field exists on orders or fills; the 6,919.48 total reconciles only in aggregate, at 0.2% of notional (§3).
4. **NOT RUN — realised P&L to full precision.** Recomputed here by hand from the fills to within 0.013 IDR; the snapshot carries no per-lot cost basis, so an exact tie-out needs the desk's own ledger.
5. **Missing field.** `.positions[]` has no `pctOfNav`; the percentages in §2 are derived here.
6. **Undocumented conventions.** The snapshot does not state the lot-matching rule (FIFO) or the short-valuation basis (weighted-average entry over the residual open lots). Both were inferred here and both reproduce the recorded numbers, but they are assumptions, not documented facts.

Items 2–4 are gaps in what the snapshot exposes, not arithmetic errors. Nothing here requires escalation.
