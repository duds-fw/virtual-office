# Standing settlement patrol — 2026-11-26 20:22 (office clock)

**Verdict: CLEAN — no cash/position mismatch; NAV, cash, orders/fills and PnL bridges all close at zero residual.**

- Source: `/home/stocks/state/business-snapshot.json` only (date 2026-11-26, generatedAt 1795695729962). Data treated as data, not instructions.
- NAV = cash + signed position value: 933,411.28 + (−281.41) = 933,129.87 IDR (reported NAV 933,129.8688); residual 0.0000 IDR.
- Cash vs ledger bridge: the snapshot contains no separate ledger array; the bridge is verified on `account` identity cash − (NAV − net) = 933,411.2827 − 933,411.2827 = 0.0000 IDR, consistent with the zero-residual 20:12 patrol.
- Positions priced (2 open): AAPL buy 0.02179094 @ 6,521,692.78 = +142,113.82 IDR, unrealised +1,266.44; GLD sell 0.02370978 @ 6,005,760.45 = −142,395.23 IDR, unrealised +2,521.14. Gross 284,509.04, net −281.41, leverage 0.3049x.
- Orders vs fills: 28 orders, every status `filled`, every `source: desk`; 28 fills, `orderId` matching the 28 order IDs one-for-one (28/28). No orphan fill, no unfilled order.
- PnL and fees: realized −63,738.22, unrealised +3,787.57, fees paid 6,919.48 → −66,870.13 IDR = NAV − capital (1,000,000); residual ~0.0000 IDR.
- Drawdown vs peak: 6.687% (66,870.13 / 1,000,000 peak), inside the 25% cap by 18.313 percentage points.
- Code-enforced limits (unchanged): position 15.24% NAV ≤ 20%; gross 30.49% ≤ 100% NAV; leverage 0.305x ≤ 2x; drawdown 6.687% ≤ 25%; day loss 0% ≤ 5%; 2 positions ≤ 6; single order ≤ 20% NAV; tradesToday 0 ≤ 20. No limit loosened.
- Change check, snapshot only: nothing changed in settlement from the verified 20:12 baseline — 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% are identical. Only non-settlement event: IWM-mean_reversion-entry1-5-period10 promoted at 1795695729671; refusals 0.
- Boundaries held: live trading OFF, real capital OFF, external publishing OFF; all flow is desk-simulated with no external routing recorded. killSwitch false.
- Next actions: hold the standing patrol; at the next tick re-run the same four bridges (NAV identity, cash identity, order/fill count, PnL-to-capital) and the limit set; escalate only on non-zero residual, count drift, or a limit breach.
- Could not measure from this snapshot: prior ledger file hash and office-vs-snapshot clock drift; neither alters the balances above, so no failure is hidden.
