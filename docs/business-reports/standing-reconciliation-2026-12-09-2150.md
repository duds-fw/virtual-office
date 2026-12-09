# Standing Settlement Patrol — 2026-12-09 21:50 UTC

Source: `/home/stocks/state/business-snapshot.json` (account/risk/positions).

**Cash & position integrity:** NAV 910,745.92 IDR | cash 912,303.23 | gross 274,863.08 | net -1,557.31 | committed notional 275,853.58 | leverage 0.303x | realized PnL -80,532.42 | fees 9,712.17 | open positions 2 (account) vs 2 listed.

**Positions:** GLD sell (short) — qty/entry/mark/unrealized not populated in snapshot fields; AAPL buy (long) — qty/entry/mark/unrealized not populated. Gross/net/committed are populated at account level, indicating positions carry exposure, but per-position mark fields are blank (a reporting gap, not a cash mismatch).

**Verdict:** No cash-vs-position mismatch evident (cash + net aligns with NAV within rounding; fees/realized consistent). Flag: position-level mark/qty/PNL fields are null in snapshot — settlement visibility incomplete; reconcile should populate per-position marks. No action on the book.
