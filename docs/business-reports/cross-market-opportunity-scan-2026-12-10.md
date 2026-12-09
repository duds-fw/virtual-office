# Cross-market opportunity scan (2026-12-10)

**Scope:** Harbor Virtual Stockbroker Company (simulated). This scan is based on `business-config.js` and the current tick snapshot in the orchestrator state (no live `state/business-market.json` / `state/business-strategies.json` files were readable at write time; assumptions stated below).

## 1) Current market snapshot summary (from available sources)

From `business-config.js` (authoritative config):
- Capital (simulated): **1,000,000 IDR** (book context).  
- Markets in scope (families/providers): **equities** (Nasdaq, 8 symbols), **etfs** (Nasdaq, 6), **indices** (Nasdaq, COMP/NDX), **fx** (Frankfurter, 5 pairs quoted USD), **crypto spot** (Binance, BTCUSDT/ETHUSDT/SOLUSDT), **xmr** (Kraken, XMRUSD; `ownerAlertPriceUsd` 500, monitoring/alert context only), **futures** (Binance perps BTC/ETH listed; traditional futures wired but gated by `ALPHAVANTAGE_API_KEY` and currently enabled symbols CL/GC in config context noted there — treat as availability-gated, not guaranteed tradable without feed/keys).
- **Hard limits (enforced by risk-engine.js):** 1 instrument **≤20% NAV**, whole book **≤100% NAV** gross, leverage **≤2x**, drawdown limit **25%**, daily loss limit **5%**, max **6 open positions**, **20 trades/day**, one order **≤20% NAV**, min notional **5,000 IDR**. No order opens risk unless a promoted strategy stands behind it; risk-reducing orders not blocked.

From latest tick snapshot (untrusted board context, 2026-12-10 run):
- Book: **NAV 910,746 IDR**, cash **912,303 IDR**, gross **274,863 IDR** (~30.2% of NAV), **2 open positions**, realised **-80,532 IDR**, fees **9,712 IDR**.
- Risk: drawdown **8.9%** (limit 25%), gross **30.2% of NAV** (limit 100%), trades today **0/20**, kill switch **off**.
- Strategies (registry summary as reported): **promoted 4** (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30), **validated 0**, **research 18**, **retired 0**.
- Market gaps: **none** reported in that snapshot.

**Assumptions (stated):** No on-disk `state/business-market.json`/`state/business-strategies.json` was read in this write step; instrument-level freshness/liquidity and live bars are not re-fetched here. Any opportunity below is **candidate ideas** requiring Thesis/Validation and fresh market-data integrity checks before execution.

## 2) Candidate opportunities (3–5), cross-family

1. **US ETFs (Nasdaq) — GLD continuation / volatility-aware add (low urgency)**  
   - Rationale: GLD already has a **promoted** momentum rule in the reported set (lookback30, threshold0). With gross at ~30% and only 2 positions, there is theoretical room under 6-position and 100% gross caps — but any new or resized risk must be strategy-backed and pass risk-engine checks. Prefer **paper/sim** validation of current rule behavior on fresh bars before increasing exposure.  
   - Family: `etfs` (GLD). Constraints: single-name ≤20% NAV; total gross still well under 100%.

2. **US Equities (Nasdaq) — AAPL trend follow discipline review**  
   - Rationale: Promoted **AAPL trend fast10/slow20** exists. Opportunity is to **audit** whether current market regime matches the rule’s assumptions using fresh integrity-checked bars (and document why/why not). Not an automatic “buy more” signal.  
   - Family: `equities` (AAPL). Keep sizing aligned to `TRADING.positionPct`/risk caps; 6-position cap means adding unrelated names competes for slots.

3. **US ETFs (Nasdaq) — IWM mean-reversion watchlist (selective)**  
   - Rationale: Promoted **IWM mean_reversion (entry1.5, period10)** is on the book contextually (per snapshot). Candidate is **monitor-only** unless a new validated signal appears; mean reversion can whipsaw in trend regimes — needs Validation evidence before treating as actionable expansion.  
   - Family: `etfs` (IWM).

4. **FX (Frankfurter) — small diversification probe only if strategy exists**  
   - Rationale: FX family is enabled (EUR/JPY/GBP/SGD/AUD vs USD). No promoted FX strategies listed in the snapshot summary above; therefore **no order may open risk** without a promoted strategy. Opportunity is **research only**: identify one liquid pair and define a falsifiable rule candidate for Thesis → Validation pipeline.  
   - Family: `fx`. Extra care: FX costs include `fxCostBps` in config; ensure backtest/eval accounts for costs.

5. **Crypto spot / XMR (Binance, Kraken) — XMR rule in place; BTC/ETH/SOL idle unless promoted rules**  
   - Rationale: Promoted **XMRUSD mean_reversion (entry2, period30)** exists (Kraken). XMR also has `ownerAlertPriceUsd` 500 for alerts (not a trade trigger). BTCUSDT/ETHUSDT/SOLUSDT have no promoted strategies in the reported set → research candidates only. Any crypto perp/futures exposure remains bounded by existing config and must respect the same risk engine gates.  
   - Families: `crypto`, `xmr`. Note calendar/freshness differences (daily vs intraday feeds per config) when evaluating integrity.

**Optional (gated):** Traditional futures (CL/GC via AlphaVantage) — only if API key/feeds are operational and explicitly enabled in practice; otherwise treat as **data/availability gap**, not an opportunity to trade today.

## 3) Risks and constraints (must hold)

- **Per-instrument concentration:** ≤20% NAV per instrument; current gross ~30% across 2 positions implies limited headroom before concentration pressure relative to adding a third meaningful sleeve without resizing — every order still subject to risk-engine approval.
- **Gross/leverage:** Gross ≤100% NAV, leverage ≤2x. Snapshot shows ample room numerically but **do not assume** headroom without fresh marks and open-position valuation.
- **Position count:** ≤6 open positions; adding new instruments consumes slots.
- **Throughput:** ≤20 trades/day; one order ≤20% NAV; min notional 5,000 IDR.
- **Strategy gate:** **No order opens risk without a promoted strategy** on record; risk-reducing orders may be allowed per engine rules (do not assume). Promoted set currently small (4); validated set 0 suggests limited proof depth.
- **Data integrity:** Trades only on integrity-checked series per `DATA_INTEGRITY` (staleness, flat/stuck, holes, session-move limits by asset class, corroboration rules). A “gap: none” in snapshot is a point-in-time note, not a substitute for per-run checks.
- **Mandate/boundaries:** Live trading off, real capital off, external publishing off; no live credentials/real-money orders. Any recommendation must remain in simulation/research/validation lanes unless owner authorizes otherwise (outside this scan).
- **XMR note:** `ownerAlertPriceUsd` is an alert threshold, not a trading signal by itself.

## 4) Recommended next actions (for Thesis phase)

1. **Confirm ground truth files** before Thesis writes: locate/refresh `state/business-market.json`, `state/business-strategies.json`, and latest `business-snapshot.json` context; list which instruments are currently marked tradable/integrity-pass.
2. **Pick 1–2 thesis candidates** only from families with a clear path: (a) deepen evidence for existing promoted rules (GLD/AAPL/IWM/XMR) via out-of-sample/robustness notes, or (b) define one new falsifiable rule for a family with no promoted coverage (e.g. one FX pair) following `RESEARCH_MENU` patterns in `business-config.js`.
3. **Define validation criteria upfront** (for Validation phase): minimum bars, cost assumptions per `COSTS`, drawdown/loss behavior bounds consistent with RISK, and explicit pass/fail tied to promotion rules in `strategy.js` (do not hand-wave).
4. **Respect capacity:** with 2 open positions and 6 max, any thesis that implies new simultaneous exposures must include a sequencing plan (close/reduce first) consistent with risk-reducing allowances.
5. **Output handoff:** Thesis should produce a short memo naming: instrument(s), proposed rule id/params, data window, expected failure modes, and what `business_test.js`/desk dry runs would be needed before Risk Approval.

---
*Generated 2026-12-10 (Harbor orchestrator tick). Verify against current `state/*` and run `node business-desk.js run` / checks before acting.*