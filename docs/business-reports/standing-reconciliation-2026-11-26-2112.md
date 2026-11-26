# Standing settlement patrol — 2026-11-26 21:12 (office clock)

VERDICT CLEAR — no cash/position mismatch: the NAV bridge reconstructs with zero material residual and all counts match the verified 21:02 baseline.

## Source and change check
- Source: `/home/stocks/state/business-snapshot.json` only (generatedAt 1795698729955), read as data. No other file was read.
- Verified baseline (21:02 patrol): 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%. This snapshot matches all four; nothing changed on those measures.
- No change can be established beyond that: a single snapshot provides no prior state to diff against, and no change is claimed.

## NAV = cash + signed position value
- Cash 933,411.2827094197 IDR; AAPL buy +142,113.81510858733; GLD sell −142,395.22901711328; signed position sum −281.41390852595214 (= `account.net`).
- 933,411.2827094197 + (−281.41390852595214) = 933,129.8688008937 IDR vs `account.nav` 933,129.8688008938 — residual ~1e-10 IDR (rounding).
- Gross 284,509.0441257006 = 142,113.81510858733 + 142,395.22901711328. No residual.

## Cash vs ledger bridge
- Reconstructable bridge: NAV = capital 1,000,000 + realizedPnl (−63,738.22499143033) + unrealised (+3,787.57435681741) − fees (6,919.480564493683) = 933,129.8688008934 IDR; residual ~4e-10 IDR.
- Opening-cash ledger bridge: NOT reconstructable — the snapshot has no separate opening-cash (or entry-cost) field. This is a data limitation, not hidden cash; no residual can be computed or alleged.
- Cash is not expected to equal capital + realizedPnl − fees alone: open long/short entries move cash before marking. That difference is not treated as a mismatch.

## Positions priced; orders vs fills
- Both positions are priced: AAPL 6,521,692.78 IDR/unit (unrealised +1,266.4356006336873), GLD 6,005,760.45 IDR/unit (unrealised +2,521.138756183727).
- 28 orders, every one `status: filled`; 28 fills; the 28 fill `orderId` values match the 28 order IDs one-for-one. No orphan, duplicate, or unfilled order.

## PnL, fees, drawdown
- Realised −63,738.22499143033; fees paid 6,919.480564493683; unrealised +3,787.57435681741; NAV sits 66,870.1311991062 IDR below 1,000,000 capital.
- Drawdown 6.687013119910623% (reported 6.687%): 1 − 933,129.8688008938 / 1,000,000. No explicit peak field; capital used as peak, consistent with the baseline.
- Max-day-loss check not measured: the snapshot has no day-loss field (`risk.tradesToday` = 0). Not asserted as compliant.

## Limits, boundaries, next actions
- Code-enforced limits in `risk.limits` only: one instrument ≤20% NAV (AAPL 15.23%, GLD 15.26%), whole book ≤100% NAV (gross 30.49%), leverage ≤2 (0.3049), drawdown ≤25% (6.687%), max day loss 5% (unmeasured), ≤6 positions (2), ≤20 trades/day (0), one order ≤20% NAV. No measured breach; no looser limit implied.
- Patrol boundary: live trading OFF, real capital OFF, external publishing OFF; this report transacts and publishes nothing.
- Next: keep the zero-residual NAV check; add an opening-cash/entry-cost field if the cash-vs-ledger bridge must be reconstructable; diff a second snapshot to establish change detection.
