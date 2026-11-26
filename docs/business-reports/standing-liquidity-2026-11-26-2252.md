# Standing market-making patrol — 2026-11-26 22:52 (office clock)

Verdict: no spread or liquidity change merits notice; the book is unchanged and microstructure remains unobservable in this simulation.

## Data limitation

- Scope: `/home/stocks/state/business-market.json` (generatedAt 1795704729981) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795704730001), both dated 2026-11-26; read-only file tools only.
- No `quote`, `bid`, `ask`, `depth`, `spread`, slippage or impact field exists in either file (market L4-666; snapshot L1-3040). Only bar-derived `last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays` plus `tradable`/`reasons` are present — unchanged from the 22:42 patrol, explicitly NOT a passed spread check.
- No explicit integrity/health verdict field beyond `tradable` (bool) and `reasons` (array); the `verdict`/`stale` text at snapshot L2424 is strategy-promotion QA, not instrument integrity.

## Universe and integrity

- Universe: EXACTLY 29 instruments, 26 tradable, 3 excluded — unchanged from the verified baseline. The prior 28 instruments / 25 tradable count was a miscount and is not carried forward.
- Exclusions unchanged: `NVDA` 31.5% move on 2026-11-23 vs 0.30 stocks limit (market L52-75); `CL` 30.5% of expected sessions missing, 51 missing of 116 bars (L629-652); `GC` 0 bars, "no cached series" (L654-663).
- Newly untradable: none; no instrument flipped `tradable` to false this tick.

## Book and risk

- Orders: 28, all `type:"market"` and `status:"filled"` (snapshot L39-872); no limit or quote-driven orders, so no spread-capture evidence to assess.
- Positions/NAV: AAPL buy 142,113.82 IDR (~15.2% NAV, L20-28) and GLD sell 142,395.23 IDR (~15.3% NAV, L29-37); NAV 933,129.87, cash 933,411.28, gross 284,509.04, leverage 0.305, drawdown 6.69%, realized PnL -63,738.22, fees 6,919.48 (L8-18).
- Risk state: killSwitch false, `tradesToday` 0; enforced limits only — one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV (L1183-1197). Nothing breached; no looser limit implied.

## Boundaries and failures

- Boundaries: live trading OFF, real capital OFF, external publishing OFF.
- Failures: none beyond the standing missing-microstructure data limitation; no state edits made.
- Reproduction: file reads and targeted greps for `tradable`/`reasons`, order `type`/`status`, NAV/positions/risk fields and microstructure keywords; no shell command, tests, git or remote action run.
