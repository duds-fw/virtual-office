# Standing settlement patrol — 2026-12-14

Recorded positions do not reconcile to the fill ledger in `/home/stocks/state/business-snapshot.json`.

- **GLD**: recorded short 0.0219982078 units vs. net of 10 fills short 0.0006931409 units (overstated by 0.0213050669; the 0.0213050669-unit orphan-exit buy is not reflected).
- **AAPL**: net of fills is short 0.0228038305 units, but no AAPL position is recorded (~147,394 IDR notional).
- **NVDA**: net of fills is short 0.0427576903 units, but no NVDA position is recorded (~135,009 IDR notional).

EEM, CAT, MXNUSD, IWM, XMRUSD and XOM reconcile to fills. Reported cash 1,047,469.32 IDR and NAV 908,844.51 IDR are internally consistent with the stale position set; both need re-derivation after repair, and `openPositions` should be 7, not 5.

Sources: /home/stocks/state/business-snapshot.json
