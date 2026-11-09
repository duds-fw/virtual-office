# Standing Settlement Report — 2026-11-10 02:24

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1794248604652) and `/home/stocks/state/business-market.json` (generatedAt 1794248604610). Shaped by `standing-settlement-2026-11-10-0208.md`. Patrol only; no board, state, code, or task changes.

## Verdict

**PASS.** No reconciliation break, no missing fill, no unmatched order, no open settlement item. All mechanical invariants hold, identical to the 02:08 patrol baseline. Risk posture unchanged (killSwitch false, drawdown 5.79% vs 25% limit, leverage 0.45 vs 2.0 limit, 0 trades today against a 20-trade daily cap).

## NAV / Cash / Gross Reconciliation

- Starting capital: 1,000,000 IDR.
- NAV: `942086.5926397454` IDR.
- Cash: `803751.6636221852` IDR.
- Net: `138334.92901756018` IDR (longs less short).
- Reconciliation: cash + net = `942086.5926397454` = NAV. Balanced to full precision.
- Gross exposure: `425638.52843045443` IDR = XOM `137543.38333311654` + NVDA `144443.34539089078` + GLD short `143651.79970644714`. Balanced to full precision (rounding only at the 1e-9 level).
- Gross / NAV: 45.18% (leverage `0.45180403983651524`), within the 100% gross-exposure cap and 2.0 leverage limit.
- Open positions: 3, matching `positions.length` (XOM, NVDA, GLD).

### NAV construction note

NAV = cash + net position value, not gross. Net subtracts the short GLD leg, so NAV sits below cash + gross by the short notional. Cash + gross = 1,229,390.19 IDR, which is not NAV and must not be mistaken for it; only cash + net equals NAV. Re-running the check in both directions (NAV − cash = net) confirms no drift between the two legs of the identity.

## Orders and Fills

- Orders filed: 14, every one with status `filled`.
- Fills ledger: 14 fills, one per order (order→fill ids map 1:1, no orphaned fill, no unfilled order).
- Symbols traded across the ledger: XLE, XOM, NVDA, GLD (entry and close-out legs). Current book retains XOM and NVDA longs plus the GLD short; XLE and IWM were fully exited and carry zero post-position share.
- Pending / open order queue: none. Every ledger entry is terminal/filled, so no settlement-pending item exists.
- tradesToday: `0`; daily trade cap 20 not approached.

## PnL and Fees

- Realized PnL: `-23,689.53655960046` IDR (cumulative realized losses on closed legs).
- Fees paid: `3,275.897250612661` IDR (commission/fees across all fills).
- Aggregate realized result including fees: `-26,965.43381021312` IDR before any unrealised movement.
- Unrealised PnL on the current book: XOM `-17,840.14046937818`, NVDA `-13,326.406236002314`, GLD short `+218.5731553389657` → total `-30,947.97355` IDR. Consistent with NAV below starting capital (drawdown 5.79%).
- GLD short is the only position carrying positive unrealised PnL at this tick.

## Open Positions (3)

1. XOM (equities, buy) — 0.045813480147741524 units @ 3,002,247 IDR, value 137,543.38 IDR, unrealised -17,840.14 IDR.
2. NVDA (equities, buy) — 0.042757690342175206 units @ 3,378,184 IDR, value 144,443.35 IDR, unrealised -13,326.41 IDR.
3. GLD (etfs, sell/short) — 0.021305066894913596 units @ 6,742,612 IDR, value 143,651.80 IDR, unrealised +218.57 IDR.

GLD short is intact: side `sell`, units match the momentum open and the position is unchanged since that fill. No reduce-only close has entered since; the short rests untouched. Gross weight of the short is 33.74% of gross (143,651.80 / 425,638.53).

## Cash and Position Detail

- Cash 803,751.66 IDR on a 1,000,000 IDR base, i.e. 80.38% of starting capital now free.
- Largest single open: NVDA 144,443.35 IDR (15.33% of NAV); all three opens are at the nominal 15% target weight, none breaches the 20% per-position cap.
- Total open value 425,638.53 IDR across 3 symbols; net after the GLD short 138,334.93 IDR.

## Data-Integrity Exceptions (CL, GC)

Carried over from `business-market.json` — these are instrument-quality issues and create no settlement discrepancy, since CL and GC have no cash, order, position, or fee entry in this snapshot tick:

- CL (futures, alphavantage): tradable = false. Last bar 2026-11-03 is 7 days old; 31.0% of expected sessions missing (45 missing sessions, longest hole 3 bars, 100 bars observed from 2026-06-12 to 2026-11-03). Not reflected in any cash, order, position, or fee entry.
- GC (futures, alphavantage): tradable = false. Zero cached bars; reason "no cached series". No entry anywhere in the snapshot ledger.
- Action consequence: neither instrument is on the book, so settlement is unaffected; any future CL/GC strategy promotion must first clear the data gap (CL refresh / GC backfill) before a position could be opened.

## Drawdown and Risk

- Current drawdown: 5.7913% of starting capital, within the 25% maxDrawdown limit with 19.21 percentage points of headroom.
- Deterioration vs starting capital: NAV 942,086.59 IDR vs 1,000,000 IDR base, a -57,913.41 IDR shortfall driven by the -23,689.54 realized loss plus the -30,947.97 open unrealised loss and -3,275.90 fees.
- Leverage 0.4518, well inside the 2.0 cap; gross 45.18% of NAV inside 100%.
- killSwitch false; no risk warnings on any of the 14 orders (all riskApproval.warnings arrays empty).
- Headroom remains ample: gross would need to roughly double and leverage quadruple to approach a limit.

## Feed Freshness

- Equity/ETF spot instruments report last close 2026-11-06 with ageDays 4; crypto instruments 2026-11-09 with ageDays 1. CL is stale (7 days). No feed gap blocks the current book, since all held symbols are equity/ETF and crypto, not futures.

## Next Actions

1. Continue routine settlement patrols; this tick matches the 02:08 baseline exactly (same generatedAt, identical NAV/cash/gross/net, same realized PnL and fees), so no break is flagged and no escalation is warranted.
2. Keep GLD short monitoring as usual — it is the only profitable open position and its mark (+218.57 IDR) is small relative to the equity losses; watch for a momentum-flip close.
3. Keep XOM and NVDA unrealised-loss monitoring in place; both sit ~-12% to -13% on open value and are the source of the current drawdown.
4. Escalate only if a future reconciliation differs from this baseline (NAV ≠ cash + net, gross ≠ sum of position values, order/fill count mismatch, or any new pending order). No dispatch or board change required from this report.
5. Track the CL (stale 7 days) and GC (no series) data-integrity exceptions for remediation before any futures strategy is promoted; neither affects this settlement.

Report ends. No state writes, no task updates, no dispatch initiated.
