# Standing Settlement Patrol — Reconciliation, 2026-11-24 01:32

**Scope.** Inter-intake settlement and cash-integrity patrol of the simulated-capital book. Sole source: `state/business-snapshot.json` (date 2026-11-24, generatedAt 1795483929762, 1,000,000 IDR simulated capital). No other source was consulted.

**Headline: no mismatch found.** Cash ties to the fill ledger, NAV ties to cash plus net position value, and all 27 filled orders carry exactly one matching fill.

## 1. Cash against the ledger

Reconstruction from the 27 fills (sell notional credits cash, buy notional debits cash):

- Credits, 12 sells: 1,694,965.3867454123 IDR
- Debits, 15 buys: 1,759,704.7594864646 IDR
- Net fill flow: **−64,739.3727410523 IDR**
- Less `feesPaid`: 6,909.340292463753 IDR
- Reconstructed cash = 1,000,000 − 64,739.3727410523 − 6,909.340292463753 = **928,351.2869664839 IDR**
- Reported `account.cash`: **928,351.2869664844 IDR**
- Difference: 0.0000000005 IDR (floating-point residue only). **No mismatch.**

Independent cross-check: net fill flow should equal realized P&L less the cost basis still open. Realized P&L −63,738.22499143033 minus net open cost basis (AAPL long 140,847.37950795362 less GLD short 139,846.23175833176 = 1,001.14774962186) gives −64,739.37274105219, agreeing with the ledger sum.

## 2. NAV against cash plus NET (shorts netted)

- AAPL long: 136,327.8956542943 IDR
- GLD short: 134,724.91809856737 IDR — netted, not added
- NET = 136,327.8956542943 − 134,724.91809856737 = **1,602.97755572693 IDR** (reported `net` 1,602.9775557269168)
- cash + NET = 928,351.2869664844 + 1,602.9775557269168 = **929,954.2645222113 IDR**
- Reported `account.nav`: **929,954.2645222113 IDR** — **exact match, difference 0.0000000000 IDR.**
- Supporting fields also agree: GROSS 271,052.8137528617, leverage 0.2914689722855589, openPositions 2. Total P&L (NAV − capital) −70,045.7354777887 IDR, or −7.0045735%, matches `drawdownPct` 0.07004573547778872.

## 3. Fill completeness

The snapshot holds 27 orders, every one `status: filled`, and 27 fills. Each fill's `orderId` resolves to exactly one filled order: zero missing, zero duplicate, zero orphan fills. Fill units and prices match their parent orders. Position quantities reconcile with net fills per symbol: AAPL +0.02179093985297899 units; GLD −0.022847996072243058 units, carried as a 0.022847996072243058-unit sell.

## 4. Limits of this patrol

`feesPaid` is accepted as reported; per-fill fee postings are absent from the snapshot, so fee allocation could not be independently checked. No external broker statement or price feed was available — market marks are the snapshot's own.
