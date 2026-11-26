# Standing settlement patrol — 2026-11-26 23:12 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV identity closes with zero residual; capital gap is decomposed and is not a deficit.

**Baseline / change:** Verified baseline 28 orders and 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%; the 23:02 patrol found CLEAR with zero-residual NAV identity and capital bridge. Snapshot `date` 2026-11-26, `generatedAt` 1795705929974, capital 1,000,000 IDR; NAV 933,129.8688008938 and drawdownPct 0.06687013119910623 match the baseline exactly — from the snapshot only, nothing changed.

**NAV identity:** cash 933,411.2827094197 + signed position value (`net`) −281.41390852595214 = 933,129.8688008938 = `nav`. Residual 0.00 IDR.

**Positions priced:** AAPL buy 0.02179093985297899 @ 6,521,692.78 = 142,113.81510858733 (unrealised +1,266.4356006336873); GLD sell 0.023709775007278763 @ 6,005,760.45 = 142,395.22901711328 (unrealised +2,521.138756183727, signed negative). Gross 284,509.0441257006 = |AAPL| + |GLD|; signed net = +142,113.81510858733 − 142,395.22901711328 = −281.41390852595214. `openPositions` 2.

**Orders vs fills:** 28 `ord_` records, all `status: filled`; 28 `fil_` records, each carrying an `orderId` — one fill per order, no orphan or duplicate ID observed.

**PnL and fees:** realised PnL −63,738.22499143033; fees paid 6,919.480564493683; unrealised +3,787.5743568174143 (sum of both positions).

**Cash/capital bridge:** capital + realised PnL − fees = 1,000,000 − 63,738.22499143033 − 6,919.480564493683 = 929,342.294444076; cash is 933,411.2827094197, leaving +4,068.9882653437 IDR. Sign-correct decomposition: unrealised +3,787.57 minus signed position value −281.41 = +4,068.99, consistent with net open-position entry cash flow but unconfirmed by any explicit field.

**Not reconstructable:** the snapshot has no opening-cash, cash-ledger, peak or day-loss field; those bridges are reported as not reconstructable / not asserted, not hidden.

**Drawdown vs peak:** drawdownPct 0.06687013119910623 = 6.687%, arithmetically capital − NAV; with no peak field the peak anchor cannot be verified. Max-day-loss check likewise not asserted (no day-loss field; `risk.tradesToday` 0).

**Limits (code-enforced only):** one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Observed leverage 0.3049x, gross 30.49% NAV (284,509.04 / 933,129.87), 2 positions; killSwitch false. No limit is loosened or implied looser.

**Boundaries:** live trading OFF, real capital OFF, external publishing OFF.

**Next actions:** (1) obtain an explicit opening-cash/cash-ledger or entry-cash field before asserting the +4,068.99 bridge beyond its decomposition; (2) recheck cash + net = nav and orders = fills next tick; (3) alert if drawdown reaches the 25% limit.

**Failures:** none found in this snapshot; unmeasurable bridges are reported as not reconstructable rather than passed.
