# Standing Execution-Book Patrol — 2026-11-24 18:02

Observation only, between scheduled intakes: no orders placed and no strategy retirement recommended. Every figure below is from the current snapshot (`generatedAt` 1795514529782), not earlier reports. All capital is simulated IDR.

**Account.** NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% NAV); net −5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L −63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off.

**AAPL (equities) buy** 0.02179093985297899 units @ 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**, unrealised −2,236.61; backed by promoted `AAPL-trend-fast10-slow20`. **Close view: none — nothing changed.** The mark loss is a price move, not a rule breach; 14.93% is inside the 20% cap; the intake decision was "skipped — already at target," giving no exit signal.

**GLD (ETFs) sell** 0.023709775007278763 units @ 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**, unrealised +1,038.57; backed by promoted `GLD-momentum-lookback30-threshold0`. **Close view: none.** This short is the closest measurable constraint: 20% NAV = 185,628.85 IDR, leaving 41,751.05 IDR (~4.5 pp) headroom — not breached. Intake decision "skipped — already at target."

**Limits.** One instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max 6 positions, one order 20% NAV, 20 trades/day — all within bounds. The 5% one-day loss ceiling is **not measurable** from this snapshot: per-order `dailyChangePct` values are stale and rejected as a proxy, so daily loss is not called clear. No order opens risk without promoted backing; risk-reducing orders are never blocked.

**Activity.** Marks unchanged from the 17:52 intake. No new order or fill: 28 orders / 28 fills, newest still `fil_mwu2xtwj002` at 02:32:47Z. Seven decisions: six skipped, one CL data-integrity refusal (30.9% sessions missing). Fresh five-entry promotion batch — XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20.

**Watch items (no new book risk).** Carry-forward `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false` — risk-increasing, not a risk-reducing exit, and not fresh; not treated as an exit. NVDA is untradable on a data-integrity failure (31.5% move beyond its 0.3 limit), but has no position and no decision in this snapshot — watch only.

**Verdict.** Close neither position: both retain promoted backing and sit inside limits; no rule, risk-limit, data-integrity or strategy-backing ground to exit.
