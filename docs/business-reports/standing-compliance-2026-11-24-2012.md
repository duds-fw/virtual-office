# Standing Compliance Patrol — 2026-11-24 20:12

Checked `state/business-snapshot.json` (generatedAt 1795522329776): account, 2 positions, 28 orders / 28 fills, refusals, 7 decisions, 50-entry promotions window, 16 strategies (9 research, 7 promoted). All capital is simulated IDR. This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager.

## Worth noting

Newest order `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR) is **risk-increasing, not a risk-reducing exit**: `riskApproval.measured.reduceOnly` is `false`; the sell adds to the existing GLD short (post-position 15% NAV). It is backed by promoted `GLD-momentum-lookback30-threshold0`, so no unbacked risk opened. Timing, exact: `order.createdAt` and fill `fil_mwu2xtwj002.at` are both 1795487567779 (0 ms gap); `riskApproval.checkedAt` is 1795487567776 — 3 ms before both. That stamp is a risk check, not a promotion. No order or fill since `fil_mwu2xtwj002` at 02:32:47Z.

## Rule checks

- **ReduceOnly:** genuine exits carry `reduceOnly: true` under `riskApproval.measured`; the GLD add correctly does not. No mislabelled exit.
- **Promoted backing:** no new order opened risk without a promoted strategy. Sole historical unbacked opening is `ord_mwg5m68m001`, reason exactly `XOM-trend-fast30-slow40: target weight 1.00`; that strategy is `research`, never promoted — the promotions ledger has zero fast30-slow40 entries. Closed by reduceOnly exit `ord_mwk6t684001`. NVDA's two historical buys cited unpromoted `NVDA-mean_reversion-entry1-period20` and were closed by orphan exit `ord_mwe95qen001`; no NVDA position or decision this intake, so no new unbacked risk. Two NVDA candidates (entry2-5-period30, entry1-5-period5) sit on the shortlist but fail their checks.
- **Decision causes:** all seven cite a reason — three "no entry signal" (XOM, IWM, XMRUSD), three "already at target" (GLD twice, AAPL), one refused: CL "data integrity: 30.9% of expected sessions missing". None unexplained.
- **Largest historical order:** `ord_mw0eheuq001`, 152,374.02 IDR (15.51% of then-NAV 982,240.37). `ord_mwe95qen001` is a separate NVDA orphan exit (135,009.24 IDR).
- **5% daily-loss ceiling:** not measurable from this snapshot (no current-day P&L or day-open NAV); not claimed clear.

## Standing record hygiene

1. `refusals` empty and `refusalCount` 0 while `decisions` records the CL data-integrity refusal.
2. `CL-mean_reversion-entry1-period10` promoted on validation metrics while the desk refused it for 30.9% missing sessions; risk engine blocks its orders, so no risk opens.
3. Promotions list is a rolling window capped at 50; freshest batch has five entries. A stable total of 50 does **not** mean no new promotions.

Bottom line: one strategy-backed, risk-increasing order worth noting; no new unbacked risk, no mislabelled exits, all decisions carry causes. Standing hygiene items remain open.
