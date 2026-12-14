# Standing settlement patrol — 2026-12-14 09:57

**Verdict: position mismatch.** Recorded positions in `/home/stocks/state/business-snapshot.json` do not reconcile to the 30-fill ledger.

- **GLD**: recorded short 0.0219982078 units vs. net of 10 fills short 0.0006931409 units (overstated by 0.0213050669; the 0.0213050669-unit orphan-exit buy is not reflected).
- **AAPL**: net of fills is short 0.0228038305 units, but no AAPL position is recorded (~147,394 IDR notional).
- **NVDA**: net of fills is short 0.0427576903 units, but no NVDA position is recorded (~135,009 IDR notional).

EEM, CAT, MXNUSD, IWM, XMRUSD and XOM reconcile to the fills; 30 filled orders map 1:1 to 30 fills with matching symbol, side, units and price. Reported cash 1,047,469.32 IDR and NAV 908,844.51 IDR are internally consistent with the stale five-position set (gross 684,050.38 IDR, net −138,624.81 IDR), so both need re-derivation after repair and `openPositions` should be 7, not 5. No state was modified.

Sources: `/home/stocks/state/business-snapshot.json` (generatedAt 1797213148824; simulated capital, IDR).