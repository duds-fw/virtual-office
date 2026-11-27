# Standing portfolio patrol — 2026-11-27 03:31

Sources: `/home/stocks/state/business-snapshot.json` (2026-11-27) and
`/home/stocks/state/business-market.json` (2026-11-27), after this tick's desk run.

**CLEAR — the book is whole, reconciled and uncommitted.** 2 of 6 position slots used, 0 of 20
trades today, 0 risk-engine refusals, kill switch off. The book has been idle because no promoted
rule fired, not because a limit stopped it.

## What the book holds

| Position | Side | Units | Price (IDR) | Value (IDR) | % of NAV | Unrealised (IDR) |
|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,521,692.78 | 142,113.82 | 15.23% | +1,266.44 |
| GLD | sell | 0.023709775007278763 | 6,005,760.45 | 142,395.23 | 15.26% | +2,521.14 |
| **Gross** | | | | **284,509.04** | **30.49%** | **+3,787.57** |
| **Net** | | | | **−281.41** | **−0.03%** | |

NAV 933,129.87 · cash 933,411.28 · capital 1,000,000 IDR · realised −63,738.22 · fees 6,919.48.

## Uncommitted capacity — and why it stays uncommitted

- Gross headroom to the 100% line: **648,620.82 IDR (69.51% of NAV)**.
- Per-position headroom: 44,512.16 IDR on AAPL, 44,230.74 IDR on GLD (both at 76% of the 20% line).
- Position slots free: **4 of 6**.
- The desk's own decisions on this run: all five promoted strategies were skipped — three
  "already at target", two "no entry signal". Capacity is idle by signal, not by limit.

So the office's standing order ("never idle") and the market are pulling against each other.
The book cannot manufacture an entry: `no order opens risk unless a promoted strategy stands
behind it`, and no promoted rule fired.

## One opportunity

**GLD-momentum-lookback30-threshold0 is promoted** (Sharpe 1.43 / held-out 1.63, max drawdown 13.9%
ceiling 25%, 97 trades floor 30, 26 held-out trades floor 10). All five office criteria cleared on
2026-11-27. The strategy sits idle because no new signal fired at the 00:22:09Z cycle; the GLD
short at 15.26% of NAV is already at target weight per the promoted rule.

## One action

**Hold the GLD short to its closing condition and await the next promoted-strategy signal.**
No new risk is warranted while the book is net flat and both legs are at 76% of the per-instrument
cap. If the GLD short moves against the office, the risk engine must accept a reducing order —
which since this morning it does, as the kill switch no longer blocks risk-reducing orders.

---

*Standing patrol by the office. No file other than this report was written; no order was placed; no
limit was changed.*