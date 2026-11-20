# Standing Positions Patrol — 2026-11-20 13:27

Source: `state/business-snapshot.json` (date 2026-11-20, generatedAt 1795152430730). Simulated IDR book; no live trading enabled.

## Open positions (1)
| Symbol | Side | Units | Value IDR | Share of NAV | Unrealised P&L IDR |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 140,194.68 | 15.02% | -652.70 |

NAV IDR 933,543.73; cash IDR 793,349.05; gross IDR 140,194.68 (= 15.02% of NAV, leverage 0.1502); `account.openPositions` = 1.

## Book activity
- Orders: 24; all status `filled` (none rejected/cancelled/open).
- Fills: 24; newest `at` 1795066166153 = 2026-11-19 (UTC).
- `risk.tradesToday`: 0; `risk.killSwitch`: false.
- Decisions: 2, both `skipped`: IWM "no entry signal"; AAPL "already at target". `promotions`/`demotions` empty. No `refusals` field in file.

## Observation only — next intake (NOT a trade instruction)
The book is still one name (AAPL), the sole position and the only source-traceable holding in `positions`. The position is underwater by IDR -652.70 and sits at 15.02% of NAV. If asked next intake, AAPL is the name I would flag as trim/close candidate to remove single-name concentration — subject to the recorded 20% per-instrument and 6-position limits, not because any limit loosened. No order placed, nothing promoted; nothing above instructs a trade.
