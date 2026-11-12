STANDING COMPLIANCE REPORT — 2026-11-13 04:08
Role: bdc (compliance patrol). Source: state/business-snapshot.json, state/business-market.json,
state/client.json, business-config.js, server.js (report path). Method: file evidence only.

1. BOUNDARIES — PASS
   business-config.js MANDATE.boundaries: liveTrading false, realCapital false, externalPublishing false.
   No live-broker or real-money credential appears in business-config.js or the business state files.
   The book is simulated (capital 1,000,000 IDR; simulated fills only).

2. OPEN POSITION BACKED BY A PROMOTED STRATEGY — FAIL (2 of 3)
   AAPL buy 140,847.38 — AAPL-trend-fast10-slow20, status promoted → OK.
   NVDA buy 135,009.24 — only record NVDA-mean_reversion-entry1-period20, status research (demoted) → none.
   GLD sell 141,400.98 — only record GLD-momentum-lookback30-threshold0, status research, validation fail → none.
   The mandate bars *opening* risk without a promoted strategy; it does not force an exit on demotion,
   and the snapshot states no such rule. Holding is therefore not a limit breach — but 2 of 3 open
   positions (276,410.22 IDR = 29.46% of NAV) now sit on demoted strategies.

3. ORDERS PREDATING PROMOTION — FAIL
   Counterexamples (order.createdAt < strategy.promotedAt, both from the snapshot):
     ord_mvy7m2mj003 XOM buy 1793560499659 < XOM-trend-fast10-slow30 promotedAt 1793936094454
     ord_mw1i3kdg001 XOM buy 1793759510500 < XOM-trend-fast10-slow30 promotedAt 1793936094454
     ord_mw4fm4yh011 IWM buy 1793936736665 < IWM-mean_reversion-entry1-5-period10 promotedAt 1794514049637
   Limitation (not hidden): the registry overwrites promotedAt on re-promotion, so one snapshot cannot
   prove the promotion state at every order instant. The IWM case may reflect a re-promotion rather than
   a genuine pre-promotion entry; the XOM case is not explained by any later re-promotion of that rule.
   Note: the NVDA/GLD entries at 1793560499xxx follow their strategies' promotedAt by ~0.2s — promoted
   at entry, demoted later; they are not pre-promotion counterexamples.

4. HARD LIMITS — PASS (none breached)
   limit / current / headroom
   gross exposure     100%  / 44.46%            / 55.54pp
   per-instrument      20%  / 15.07% (GLD)      /  4.93pp
   leverage           2.0x  / 0.4446x           / 1.5554x
   drawdown            25%  / 6.16%             / 18.84pp
   daily loss           5%  / 0% realised today /  5.00pp
   open positions       6  / 3                  / 3
   trades/day          20  / 0                  / 20
   killSwitch false; tradesToday 0.

5. OWNER-DIGEST DELIVERY — configured; per-day receipt not evidenced
   state/client.json: transport telegram, botToken set, chatId 6491254716, reportsEnabled true,
   reportHour 8, timezone Asia/Jakarta. server.js startClientReports() fires the digest at the owner's
   reportHour via client.send — the path is live and configured.
   The accepted QA artifact docs/acceptance-verification-harbor-trading.md records ac_digest UNMET
   citing "botTokenSet: false, chatId: null" (2026-10-29 audit). That evidence is STALE: the channel is
   now paired. Residual: no per-day send receipt is persisted (lastSentDay is in-memory only), so
   delivery is configured but not evidenced for any specific day.

VERDICT: 2 FAIL (checks 2 and 3) — boundaries PASS, no hard limit breached.
