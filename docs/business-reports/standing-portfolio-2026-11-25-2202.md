# Standing portfolio patrol — 2026-11-25 22:02

Sources: `state/business-snapshot.json`, `state/business-market.json` (both dated 2026-11-25). Simulated IDR book.

## Account
- Start capital: 1,000,000 IDR. NAV: 928,144.25. Cash: 933,411.28 (short proceeds lift cash above NAV).
- Gross exposure: 282,488.57 (30.44% of NAV). Net exposure: −5,267.03 (long 138,610.77 less short 143,877.80).
- Realised P&L: −63,738.22. Fees paid: 6,919.48.
- Drawdown: 7.19% (cap 25%). Leverage: 0.3044x (cap 2). Open positions: 2 (cap 6). Trades today: 0 (cap 20). Kill switch: off.

## Exposure by family and open positions (% of NAV)
- Equities: 138,610.77 (14.93%). AAPL buy, 0.02179094 units @ 6,360,935.76; unrealised −2,236.61.
- ETFs: 143,877.80 (15.50%). GLD sell, 0.02370978 units @ 6,068,290.44; unrealised +1,038.57.
- Family totals sum to gross exposure: 282,488.57 (30.44%). No other open positions.

## One risk — biggest integrity threat
- NVDA: 31.48% one-day move on 2026-11-23 against the 30% stocks move cap (`maxMovePct` 0.3148 vs `maxMoveLimitPct` 0.30). Market file sets `tradable: false` with reason "move of 31.5% ... is beyond what a stocks can do". No NVDA position is open; NVDA's strategy record is `research` with validation `fail` (OOS Sharpe −0.63 vs 0.5 floor).

## One opportunity — research only, not a trade
- XMRUSD-mean_reversion-entry2-period30 is promoted: Sharpe 1.07, OOS Sharpe 1.44 (floor 0.5), 81 trades / 29 OOS, total return 100.99%. XMRUSD last 486.36, 20-day −22.78%, `tradable: true`. Desk decision: "skipped — no entry signal". Research only; no trade proposed.

## Action inside the mandate
- Hold AAPL long and GLD short at their recorded targets; place no new order while decisions read "no entry signal" or "already at target" and tradesToday remains 0 of 20.

## Failures reported as recorded
- Decision log: CL entry "refused" for "data integrity: 30.9% of expected sessions missing"; CL has 114 bars / 51 missing sessions and `tradable: false`. GC has 0 cached bars and `tradable: false`.
- Top-level `demotions: []` and `refusals: []` (counts 0); the strategy registry carries no `demotedAt` or `validation.result: "refused"` records, so none is claimed. The NVDA strategy does carry `validation.result: "fail"` on re-measurement and remains `research`.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
