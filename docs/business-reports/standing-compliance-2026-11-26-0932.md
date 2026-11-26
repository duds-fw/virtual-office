# Standing compliance patrol — 2026-11-26 09:32

Source: `state/business-snapshot.json`, generatedAt 1795656729976. Read-only check of the office's own rules; no state changed, no order placed.

## Order evidence (28 orders, 28 fills)
- `riskApproval` present on 28/28 orders; `warnings` empty on all 28.
- `backingStrategy.promotedAt` present on 2/28: ord_mwu2xtwj001 (opening) and ord_mwn41qbt001 (exit).
- By `riskApproval.measured.reduceOnly`: 17 risk-opening orders (false or null), 11 reduce-only exits (true).
- Missing promoted evidence: 26 of 28 (16 openings + 10 exits) — unchanged from prior patrol.
- Newest order ord_mwu2xtwj001 (GLD sell, 5,070.14 IDR, `reduceOnly: false`) adds to the GLD short and is risk-increasing; its backing strategy GLD-momentum-lookback30-threshold0 is promoted (1795154863611).
- Historical unbacked opening remains ord_mwg5m68m001 (XOM buy, `XOM-trend-fast30-slow40: target weight 1.00`), a `research` strategy never promoted; closed by reduce-only orphan exit ord_mwk6t684001.
- Largest order notional 152,374.02 IDR (ord_mw0eheuq001, reduce-only GLD exit, 15.51% of then-NAV 982,240.37); smallest 5,070.14 IDR (5,000 floor).

## Decisions (6)
1. XOM-trend-fast10-slow30 — skipped: no entry signal
2. GLD-momentum-lookback30-threshold0 — skipped: already at target
3. IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal
4. AAPL-trend-fast10-slow20 — skipped: already at target
5. XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal
6. GLD-momentum-lookback30-threshold0-02 — skipped: already at target
No refused decision appears in this snapshot; CL-mean_reversion-entry1-period10 is absent from decisions here. `refusals: []` and `refusalCount: 0` still conflict with recorded refusals in prior intakes and with nested `validation.refused`.

## Promotion / demotion hygiene
- 5 strategies carry `validation.result: "pass"` with nested `validation.refused`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10, CL-mean_reversion-entry1-period10.
- 10 strategies carry `demotedAt`; `demotions` ledger has 1 entry (CL-mean_reversion-entry1-period10). Contradiction stands.
- Promoted now: XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02 (6).

## Hard limits vs observed state
- Position 15.07% of NAV (140,646.18 + 140,661.28 IDR) vs 20% cap; gross/leverage 30.14% (281,307.46 IDR) vs 100%/200% caps.
- Drawdown 6.66% vs 25% cap; tradesToday 0 vs 20; open positions 2 vs 6.
- Account: NAV 933,396.19 IDR; cash 933,411.28; net -15.10; realised P&L -63,738.22; fees 6,919.48; leverage 0.3014.
- Positions: AAPL long 140,646.18 IDR (unrealised -201.20); GLD short 140,661.28 IDR (unrealised +4,255.09).
- Historical worst postGross/postLeverage 0.75 and postOpenPositions 5, still inside 1.0/2.0/6. No limit breached or proposed looser.
- `maxDailyLossPct` 5% not verifiable: no current-day P&L or day-open NAV in snapshot.

## Mode
- `risk.killSwitch` is false; records are paper-only/simulated; no live trading or real capital enabled.
- 5% daily-loss ceiling unverified; all other observable limits hold.

Verdict: observable limits hold and the book is simulated, but promoted-evidence, refusal, and demotion logs remain incomplete.

/home/stocks/virtual-office/docs/business-reports/standing-compliance-2026-11-26-0932.md