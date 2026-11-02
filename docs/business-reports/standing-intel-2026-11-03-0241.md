# Standing intelligence refresh — 2026-11-03 02:41 (SIMULATED, paper only)
Window used: ret20d = 20 sessions to 2026-10-30 for equity/ETF/index/FX (ageDays 4) and 20 days to 2026-11-02 for crypto (ageDays 1) — the two windows do not overlap.
Top movers by |ret20d|: GOOGL −18.53% (20 sess to 10-30) · META −15.53% (to 10-30) · XOM +14.17% (to 10-30) · SOL −13.69% (20d to 11-02) · NVDA −12.53% (to 10-30) · XLE +11.46% (to 10-30) · XLK −10.16% (to 10-30) · ETH −9.84% (20d to 11-02) · BTC −7.44% (20d to 11-02) · GLD −6.41% (to 10-30).
Dispersion: growth/tech −10% to −19% over 20 sessions to 10-30 vs energy +11% to +14% (same window); crypto −7.4% to −13.7% over 20 days to 11-02 (unheld).
Standing positions (NAV 998,800 · gross 600,000 = 60.07% · net 300,000 = 30.04% · lev 0.60x · 4 legs · all P&L 0):
- XLE buy 150,000 IDR = 15.02% NAV | `XLE-trend-fast10-slow20` (promoted, OOS Sharpe 2.26)
- XOM buy 150,000 IDR = 15.02% NAV | `XOM-trend-fast10-slow30` (promoted, OOS Sharpe 2.30)
- NVDA buy 150,000 IDR = 15.02% NAV | `NVDA-mean_reversion-entry1-period20` (promoted, OOS Sharpe 0.74)
- GLD sell (short) 150,000 IDR = 15.02% NAV | `GLD-momentum-lookback30-threshold0` (promoted, OOS Sharpe 1.37)
Changed since the 02:31 risk and positions patrols: nothing substantive — same four legs, same entry prices, P&L 0, same four "already at target" desk decisions, same limits and NAV; the only state delta is the QA promotion stamps rewritten at 02:39:12–13 (XLE-trend-fast10-slow20 → validation-2026-11-03.md; XOM-trend-fast10-slow30 → validation-2026-11-02.md), both already promoted when the 02:31 patrols were written.
Not changed: marks are still the 2026-10-30 close (ageDays 4), staleness unresolved, kill switch OFF, 0 trades today, CL/GC still untradable (no cached series, unheld), no gaps, no limit binding.
View: no new development. Energy remains the only concentration — XLE+XOM 300,000 = 30.04% NAV, both rising on the 20-session window (XOM +14.17%, XLE +11.46%), so the factor still concentrates rather than disperses the book; on refreshed marks XOM is the tightest at 83% of the 20% one-instrument limit (16.66%, headroom 3.34pp).
Data event: none new — non-crypto series still end 2026-10-30 (4 days stale, all four held marks struck on that close); crypto ends 2026-11-02; CL/GC untradable but unheld.
FOLLOW-UP: refresh the equity/ETF series (a bar dated after 2026-10-30) before the next intake — entry prices, P&L, NAV and the 20% one-instrument headroom are still all marked off the 2026-10-30 close.
