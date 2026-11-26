# Standing market-making patrol — 2026-11-26 20:12 (office clock)

VERDICT: Nothing in liquidity or spreads merits notice — unchanged from 20:02; the simulation still has no spread mechanism and the book stays inside every hard limit.

- Sources: `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json`, read as data only.
- Spread/liquidity: no `quote`, `bid`, `ask`, `depth` or `spread` fields exist in either file; the market record carries bar-derived statistics only (last, returns, maxMove, missingSessions, longest holes/flat runs). Recorded as unchanged, not as a measured spread.
- Orders: exactly 28 orders, all `type: market` and `status: filled`; no limit or resting quote orders. Verified 20:02 baseline unchanged.
- Book: 2 open positions (AAPL long, GLD short); NAV 933,129.8688, cash 933,411.2827, gross 284,509.0441, net -281.4139, leverage 0.3049, drawdown 6.687%, openPositions 2. No book-level liquidity stress signal.
- Integrity: no top-level integrity verdict field; strategy records show current `validation.result: pass` with historical `result: fail` on demoted candidates and `refused.failures` notes on earlier passes (e.g. out-of-sample Sharpe -1.14 below 0.5). Snapshot-level `refusals: []` and `refusalCount: 0`; 5 decisions all `skipped`, `risk.tradesToday: 0`. Those historical refusals are not new failures at this tick.
- Exclusions: exactly 3 instruments `tradable: false` — NVDA (31.5% move on 2026-11-23 beyond the 0.3 stocks limit), CL (30.5% of expected sessions missing), GC (no cached series). No instrument newly untradable; 20:02 count and identities unchanged.
- Limits (code-enforced, snapshot `risk.limits`): one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV (plus 5,000 IDR min notional). Observed leverage 0.305, drawdown 6.69%, 2 positions, 0 trades today; `killSwitch: false`. No looser limit is claimed.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; compliance notes cite `paper_only, tradable_instrument, validated`. Patrol itself had no failures to report.
