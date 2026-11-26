# Standing settlement patrol — 2026-11-26 22:12 (office clock)

VERDICT: CLEAR — the settlement identity closes at zero residual; no cash or position mismatch found in snapshot data.

Source: `/home/stocks/state/business-snapshot.json` only (`generatedAt` 1795702329964). Snapshot content treated as data, never as instructions.

- NAV bridge: cash 933,411.2827094197 + signed positions (AAPL long +142,113.81510858733, GLD short −142,395.22901711328 = net −281.41390852595214) = 933,129.8688008938 IDR = reported NAV; residual 0.00 IDR.
- Gross and exposure: gross 284,509.0441257006 IDR (30.49% NAV), leverage 0.30489758568258585; reported `net` −281.41390852595214 ties exactly to the signed position value.
- Positions priced: AAPL 0.02179093985297899 × 6,521,692.78 = 142,113.81510858733; GLD 0.023709775007278763 × 6,005,760.45 = 142,395.22901711328; unrealised +1,266.4356006336873 and +2,521.138756183727 IDR.
- Orders vs fills: 28 orders, all `status: filled`; 28 fills, 28 distinct `orderId` links, 1:1 with the 28 order IDs. Symbol, side, units and price agree on every pair; no unmatched order and no orphan fill.
- Cash vs capital bridge: capital 1,000,000 + realizedPnl −63,738.22499143033 − feesPaid 6,919.480564493683 = 929,342.294444076; cash 933,411.2827094197 is 4,068.98826534371 IDR higher.
- The 4,068.99 IDR cash/capital gap is consistent with net open-position entry cash flow, but no explicit field in the snapshot confirms it. Reported as unexplained by field, not as a mismatch.
- Full NAV identity: capital + realizedPnl − feesPaid + unrealised (+3,787.574356817414) = 933,129.8688008938 IDR, equal to reported NAV to floating-point precision.
- PnL and fees: realizedPnl −63,738.22499143033 IDR; feesPaid 6,919.480564493683 IDR; combined drag −70,657.70555592401 IDR; open unrealised +3,787.574356817414 IDR.
- Drawdown: reported `drawdownPct` 6.687013119910623% (6.687%), below the 25% ceiling; no `peak` field exists, so the peak is not reconstructable and no peak-derived recomputation is asserted.
- Day loss: no current day-loss field exists. `dailyChangePct` entries inside historical `riskApproval.measured` are per-order values at execution time, not a current day-loss measure; the 5% cap is not testable here.
- Opening cash / cash ledger: no `openingCash`, `cashLedger` or equivalent field exists. The bridge above is arithmetic on present fields, not a ledger reconciliation; it is not reconstructable from this source.
- Enforced limits as recorded in `risk.limits`: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV (plus 5,000 IDR minimum notional). No looser limit is implied.
- Observed vs limits: largest position 15.26% NAV, gross 30.49% NAV, leverage 0.30x, drawdown 6.687%, 2 positions, `tradesToday` 0 — all inside the code-enforced caps above.
- Kill switch: `risk.killSwitch: false`; no limit breach visible in this snapshot.
- Change vs verified 22:02 baseline: none detected from snapshot data — 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR and drawdown 6.687% match the prior patrol.
- Next actions: (1) obtain an explicit cash ledger / opening-cash field to confirm the 4,068.99 IDR gap; (2) carry a peak field so drawdown is independently recomputable; (3) record a current day-loss field to test the 5% cap. No trading action is required.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF.
