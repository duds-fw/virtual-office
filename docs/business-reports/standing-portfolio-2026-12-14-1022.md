# Standing portfolio patrol

- Timestamp (UTC): 2026-12-14-1022
- Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`

## Capital & exposure
- NAV: **908,845 IDR** (start 1,000,000; realised -83,471; fees 11,644).
- Cash: 1,047,469 IDR | Gross exposure: 684,050 IDR (75.3% of NAV) | Net: -138,625 IDR (short tilt).
- Open positions (5/6): GLD sell (+4,430 unrealised), IWM buy (-2,113), MXNUSD sell (-64), CAT sell (-1,544), EEM buy (-83).

## Market context (1d movers, from market feed)
- XMRUSD +8.05% (xmr), META +5.85%, NVDA +1.56%, NDX +1.28% up; XOM -5.26%, XLE -4.81%, XLU -2.50%, CL -1.56% down. No market gaps.

## One risk
- **Position-slot pressure (5/6)** with gross already at 75.3% of NAV: one more entry fills the book, leaving no room to add a hedge without closing something.

## One opportunity
- **XMRUSD momentum (+8.05% 1d)** is the strongest mover; a promoted XMRUSD mean-reversion strategy exists — but any entry must pass risk-engine sizing and respect the 1 remaining slot / gross cap.

## One action
- Hold current book; do not open a new position until a promoted signal clears `node risk-engine.js check` and a slot is free — prioritise reviewing CAT/IWM for adverse drift if a new entry is wanted.
