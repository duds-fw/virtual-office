# Standing Intelligence Refresh — 2026-12-14 12:00 (office tick)

## Book / Risk (one-liner)
- NAV 908,844.51 IDR | cash 1,047,469.32 IDR | gross 684,050.38 IDR | net -138,624.81 IDR
- Leverage 0.76x (limit 2x) | drawdown 9.12% (limit 25%) | kill switch OFF | trades today 0/20
- Realized PnL -83,470.68 IDR | fees 11,643.90 IDR | open positions 5/6

## Standing positions (5)
- GLD — sell
- IWM — buy
- MXNUSD — sell
- CAT — sell
- EEM — buy

## Markets that moved most
- **No reliable ranking available.** Market snapshot (`business-market.json`, 2026-12-14) lists 50 instruments with `gaps=[]` but **all 50 have `bars=0` and `err=null`** (empty bar history). Price-move/return ranking cannot be computed from empty bars.

## One thing that changed since the last report
- Data-integrity anomaly: the market snapshot reports zero gaps yet contains zero bars for every instrument (50/50). Desk decisions this tick show all 8 promoted strategies skipped (`already at target` / `no entry signal`), so no new orders were placed; book unchanged.

## Evidence
- /home/stocks/state/business-snapshot.json (account/risk/positions/decisions)
- /home/stocks/state/business-market.json (50 instruments, gaps empty, bars empty)