# Standing compliance patrol

- Timestamp (UTC): 2026-12-11-1319
- Source: `/home/stocks/state/business-snapshot.json` (2026-12-11)

## Order / refusal review
- Total orders in snapshot: 30 (all `filled`, source `desk`). Non-filled/refused orders: 0.
- Recent fills (latest 5):
  - `ord_mxihy05x009` IWM buy 136,734 IDR — "IWM-mean_reversion-entry1-5-period10: target weight 1.00" (risk approved, strategy promoted by QA)
  - `ord_mxihy04u007` GLD sell 6,281 IDR — "GLD-momentum-lookback30-threshold0: target weight -1.00" (risk approved, strategy promoted by QA)
  - `ord_mxh12tmb005` AAPL sell 135,796 IDR — "AAPL-trend-fast10-slow20: target weight changed sign" (filled)
  - `ord_mxh12tlc003` GLD sell 136,023 IDR — "GLD-momentum-lookback30-threshold0: target weight -1.00" (filled)
  - `ord_mxh12tka001` GLD buy 141,282 IDR — "GLD-momentum-lookback30-threshold0: target weight changed sign" (filled)

## Boundary check
- No live trading, no real capital, no external publishing observed in snapshot.
- Orders carry risk approval and promoted-strategy backing (spot-checked latest 2).

## Verdict
One-line clear report: no refusals or rule breaches worth noting; fills are desk-sourced with risk approval and promoted strategy backing.
