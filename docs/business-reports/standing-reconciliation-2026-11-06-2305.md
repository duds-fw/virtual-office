# Standing Reconciliation — 2026-11-06 23:05

Source snapshot: `/home/stocks/state/business-snapshot.json` (generatedAt 1793977494795, date 2026-11-06). Settled book as of snapshot. No mismatches found.

## Checks

| Check | Computed | Recorded | Result |
|---|---|---|---|
| NAV = cash + net | 935,051.250635545 | 935,051.250635545 | PASS |
| Gross = sum(position valueIdr) | 701,116.8904518448 | 701,116.8904518448 | PASS |
| Leverage = gross / NAV | 0.7498165367676933 | 0.7498165367676933 | PASS |
| Drawdown % | 0.064948749364455 | 0.064948749364455 | PASS |
| Open positions count | 5 | 5 | PASS |
| Trades today | 2 | 2 | PASS |
| NAV vs target (935,051.25) | 935,051.25 (rounded) | 935,051.25 | PASS |

## Position / fill unit reconciliation (buy=+ units, sell=-units, net = position)

- XLE: fills 0.11804303905864737 + 0.006892797964122843 = 0.12493583702277021 vs position 0.12493583702277021 — PASS
- XOM: fills 0.04414084696868619 + 0.0016726331790553328 = 0.04581348014774152 vs position 0.04581348014774152 — PASS
- NVDA: fills 0.04038982405632569 + 0.002367866285849514 = 0.04275769034217520 vs position 0.042757690342175206 — PASS (floating-point only)
- GLD (side=sell): net fills = -0.021305066894913596 vs position 0.021305066894913596 (sell) — PASS
- IWM: fill 0.028654500576201256 vs position 0.028654500576201256 — PASS

## Risk-limit context (all within limits)

- Leverage 0.7498 vs max 2.0
- Drawdown 6.49% vs max 25%
- Open positions 5 vs max 6
- Trades today 2 vs max 20

## Conclusion

Clear: no mismatch. Settled book unchanged from snapshot; NAV rounds to 935,051.25. Result: no cash or position mismatch. Book reconciles.
