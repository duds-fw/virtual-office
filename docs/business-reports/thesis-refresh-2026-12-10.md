# Thesis refresh (2026-12-10)

**Context:** Harbor Virtual Stockbroker Company (simulated). Sources: `business-config.js`, latest tick snapshot (orchestrator state, 2026-12-10), and absence of readable `state/business-strategies.json`/`state/business-market.json` at write time (stated below).

## 1) Current promoted / validated / research counts (from files/snapshot)

- **From tick snapshot (reported):**
  - **Promoted (4):** `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`.
  - **Validated (0).**
  - **Research (18).**
  - **Retired (0).**
- **From repository state files:** `state/business-strategies.json` **not present/readable** in this environment at write time; treat counts above as the best available snapshot and re-confirm via `node strategy.js list` (orchestrator tool) before promoting anything.
- **Market integrity note:** Snapshot reported **market gaps: none** (point-in-time); still requires per-run integrity checks per `DATA_INTEGRITY`.

## 2) Thesis ideas consistent with hard limits (≤2x leverage implied; respect sizing/risk)

Both ideas assume: no order opens risk without a promoted strategy later; current gross ~30.2% NAV, 2 open positions, 6 max, ≤20% per instrument, ≤100% gross, ≤2x leverage, ≤5% daily loss, ≤20 trades/day, one order ≤20% NAV, min notional 5,000 IDR. All evaluation must use cost model in `COSTS`.

### Idea A — “GLD momentum guardrail” (ETF, deepen existing promoted rule)
- **Instrument/rule family:** GLD with existing promoted **momentum lookback30, threshold0** (reference only; do not alter registry outside normal process).
- **Thesis:** In recent regimes GLD momentum may persist but drawdowns cluster; the thesis is to **document a narrow operating envelope** (allowed volatility/data-freshness conditions, maximum concurrent sleeve sizing discipline) so Validation can test whether the rule still clears promotion criteria under current menu-style rigor (see `RESEARCH_MENU` context) without increasing risk budget beyond configured caps.
- **Sizing/risk posture (paper):** Target exposure consistent with `TRADING.positionPct` and never exceed 20% NAV single-name; if combined with other sleeves, keep gross well under 100% and respect 6-position cap. No leverage increase implied beyond normal notional sizing rules.
- **Failure modes:** Trend whipsaws, stale/corrupted bars rejected by integrity checks, costs eroding edge on small moves.

### Idea B — “One FX mean-reversion candidate (research-only) — EURUSD proxy framing”
- **Instrument:** Pick **one** FX pair from enabled set (e.g. EUR vs USD context via Frankfurter family) as the **only** candidate for this thesis cycle.
- **Rule sketch (candidate, not promoted):** Mean reversion on a short window (e.g. align to `RESEARCH_MENU` candidates such as period 10/20 with entry ~1–2 stdev equivalents in the office’s existing evaluation logic) evaluated on integrity-checked daily/series per `DATA_INTEGRITY.fx` (max session move 5%).
- **Thesis:** FX range behavior may offer mean-reversion edges in quiet regimes, but **edge must survive costs** (`COSTS.fxCostBps` included) and the rule must be falsifiable in out-of-sample split before any promotion consideration.
- **Hard constraint reminder:** **No promoted FX strategy exists today** → any execution is forbidden until a strategy is promoted through the full pipeline; this thesis is **pre-Validation research definition only**.

## 3) What evidence is needed before Validation

For **each** candidate taken forward:

1. **Data & integrity proof:** Fresh cached bars via `market-data.js` flows with integrity verdicts recorded; document date range, missing/hole/stale checks passed, and any corroboration cases. For FX include awareness of `fxCostBps` in PnL accounting.
2. **Reproducible evaluation:** Run defined against `strategy.js` evaluation path (or documented equivalent) using the same `RESEARCH_MENU`/parameter discipline as repo; show **in-sample vs out-of-sample** behavior, trade counts consistent with `maxDailyTrades` realism, and that costs are applied.
3. **Risk alignment evidence:** Demonstrate proposed sizing stays within **≤20% NAV per instrument**, contributes to gross **≤100% NAV**, implies **no leverage >2x**, and scenarios stay inside **≤5% daily loss** / drawdown context rules in principle (backtest/dry-run narrative + numbers).
4. **Operational readiness:** Clear entry/exit logic, parameters frozen in a proposed registry entry draft (for handoff), and a note on **position slot impact** (6-position cap) and sequencing if adding alongside existing promoted sleeves.
5. **Negative results handling:** If evidence is weak, record “do not promote” with reasons (so research count is honest) rather than advancing to Risk Approval.

## 4) Recommended handoff to Validation (concrete)

- Produce one **thesis packet per candidate** (A or B, not both at once unless explicitly scoped): hypothesis, parameter set, data window, integrity summary, expected failure modes, and the exact checks Validation must rerun (`node tools/business_test.js` relevant areas as applicable, plus strategy evaluation outputs).  
- Do **not** request Risk Approval or Promotion in this phase; Validation is the gate before either.

---
*Generated 2026-12-10. Reconfirm counts with live `strategy.js list` / current state before decisions.*