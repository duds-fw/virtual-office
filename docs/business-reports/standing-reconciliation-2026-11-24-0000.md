# Standing settlement patrol — 2026-11-24 00:00

**Verdict: no cash or position mismatch found.** All three checks reconcile to floating-point precision (residuals below 1e-9 IDR) against `/home/stocks/state/business-snapshot.json` (generatedAt 1795481529720; simulated capital, IDR). No state was modified.

## Figures checked

**1. Cash against the ledger.** The snapshot is its own ledger: 27 fills, with realizedPnL and feesPaid recorded separately. Rebuilding cash from it:

- capital 1,000,000.000000000000
- + realizedPnL −63,738.224991430330
- − AAPL entry cost (ord_mwd8hwod005) 140,847.379507953620
- + GLD short proceeds (ord_mwokutrj005) 139,846.231758331760
- − feesPaid 6,909.340292463753
- = 928,351.286966484057

Reported cash: 928,351.286966484400. Residual −0.000000000343 IDR. RealizedPnL re-derived from the round-trip fill notionals = −63,738.224991430240 vs reported −63,738.224991430330 (residual +0.000000000090).

**2. NAV against cash plus NET position value (shorts netted).** AAPL long +136,327.895654294300, GLD short −134,724.918098567370 → net +1,602.977555726930 (reported 1,602.977555726917; residual +0.000000000013). Cash 928,351.286966484400 + net 1,602.977555726917 = 929,954.264522211300, exactly the reported NAV (residual 0). Gross from the same marks 271,052.813752861670 vs reported 271,052.813752861700 (residual −0.000000000030). Independent P&L route: 1,000,000 − 63,738.224991430330 + 601.829806105048 (aggregate unrealised) − 6,909.340292463753 = 929,954.264522210970, residual −0.000000000330.

**3. Filled orders against fills.** 27 orders carry status `filled`; 27 fills exist. Every orderId maps 1:1 to exactly one fill, with matching symbol, side, units and priceIdr. No orphan fill, no `filled` order without a fill, and no quantity or price disagreement. Net units implied by the fills also reproduce the two open positions: AAPL +0.021790939852978990, GLD −0.022847996072243060.

## Scope and limits

feesPaid has no per-fill breakdown in the snapshot, so it was an input to the identities rather than independently recomputed. Mark prices are taken as given; no external price source was consulted. Fills label `currency` as USD while `capital.currency` is IDR and all amounts are `*Idr` — a labelling inconsistency with no numeric effect on the checks above.
