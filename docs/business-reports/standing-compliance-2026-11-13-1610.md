# Standing Compliance Report — 2026-11-13 16:10

- Risk limits vs actual: drawdown 6.18% (limit 25%) PASS; gross exposure 15.05% of NAV (limit 100%) PASS; leverage 0.15x (limit 2.0x) PASS; open positions 1 (limit 6) PASS; kill switch OFF; trades today 2 (limit 20) PASS.
- Position limit: AAPL 15.04% of NAV (limit 20% per instrument) PASS.
- Data integrity: 28 instruments, 27 tradable; CL untradable — 30.5% sessions missing (>10% limit) and 3-day hole; all other max-move/age/flat checks within limits. Verdict: PASS with CL excluded.
- NAV-based sizing: target 15% of NAV per instrument; AAPL sized 15.04% of NAV — within tolerance; max order notional 20% of NAV — no breach.
- Credentials: liveTrading=false, realCapital=false; Alpaca broker disabled; no live credentials stored; traditional futures feed (CL/GC) disabled pending ALPHAVANTAGE_API_KEY.
- Breaches/flags: none on risk limits or exposure. Flag: CL data gap keeps traditional-futures family partially disabled; GLD-momentum strategy demoted (OOS Sharpe 0.31 < 0.5) — no open risk.