# Compliance Report — 2026-12-09

Source: `state/business-snapshot.json` (date 2026-12-09), `docs/agency-decisions.md`. Currency IDR.

## Status of this office

This office is **not a licensed broker and does not present itself as one**. Its trading desk runs on simulated paper capital of IDR 1,000,000. Under D14 it may place real orders only through a regulated broker, on a trade-only credential with no withdrawal rights, once the account is funded and the kill switch is exercised.

## Orders placed today

1. `ord_mxfxk0h9001` — AAPL, equities, **buy** 0.0209789423 units @ IDR 6,513,811.90, notional IDR 136,652.88, status filled.
   - Risk approval (checked 1796808780908): warnings none. Measured: price source market; order 15.00% of NAV; post-position 15.00% of NAV; post-gross 30.17% of NAV; post-leverage 0.303; drawdown 8.90%; daily change +0.11%; committed notional IDR 139,200.70 → IDR 275,853.58; tradesToday 0 at check.
   - Backing strategy: `AAPL-trend-fast10-slow20`, promoted by `quality_assurance` at 1796808779957. Strategy status: promoted.

## Orders refused today

None. `risk.refusals` is empty and `risk.refusalCount` is 0. No order carries a refused status. (`risk.tradesToday` = 1.)

## Orders that opened risk without a promoted strategy

None. The only order placed today carried a promoted strategy. Across the full order record, every order with a null `backingStrategy`/`strategyId` is a reduce-only exit (XMRUSD, IWM, XOM, GLD, NVDA) and closes rather than opens risk.

## Gaps found

1. **Security sign-off not granted; Deployment gate closed.** Findings F-01 (no auth / wildcard CORS), F-02 (gate trusts caller-supplied role), F-03 (status bypass) remain open. No Deployment-phase task may be signed off until F-01/F-02/F-03 land and a re-review passes.
2. **Strategy validation refusals.** Seven candidate strategies carry a `validation.refused` record and remain `research`, not promoted: `XLE-trend-fast10-slow20` (OOS Sharpe −1.27 < 0.5), `XOM-trend-fast10-slow30` (OOS Sharpe 0.34 < 0.5), `XOM-trend-fast15-slow20` (OOS Sharpe −0.60 < 0.5), `XOM-trend-fast10-slow40` (24 trades < 30), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.52 < 1, OOS 0.48 < 0.5), `CL-mean_reversion-entry1-period10` (8 OOS trades < 10), `GLD-momentum-lookback30-threshold0-02` (OOS Sharpe 0.41 < 0.5). Promoted set unchanged: `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`.
3. **D14 live-trading authorisation incomplete.** Committed rupiah amount, broker choice, FX cost allocation and Indonesian reporting/tax position are unsettled; the kill switch is not evidenced as exercised; no funding or credential appears in the snapshot. No live order may be placed until these close.
4. **Offer pricing provisional.** The 0.30 XMR dashboard price is held pending segment research (`task_dgtt4q`); `public/offer.html` is not yet rebuilt under `task_qkbzck`, so the page and approved prices do not agree.
5. **Blocked task.** `task_hkq6yi` "Integrate with upstream sprint-board API" remains blocked (upstream dependency not ready), no gate involved, escalated at L1.
6. **Reconciliation breaks.** Reconciliation (`reconciliation-2026-12-07.md`) ties cash, NAV, gross/net and PnL internally, but flags the GLD position as stale by one buy fill of 151,693.69 IDR (16.67% of NAV): recorded short 0.0217992519 units vs fill-derived net long 0.0006643329 units. Possible unrecorded residual exposures in XOM (0.04581348 units, 136,096.14 IDR), NVDA (0.00236787 units, 7,769.75 IDR) and XLE (0.00689280 units, 7,937.43 IDR) depend on positions opened before the recorded order window and are unverifiable from this snapshot. Fills also carry `currency: "USD"` on IDR amounts (labelling inconsistency only). If the unapplied GLD fill is a real trade, reported cash and exposure are misstated by up to 151,693.69 IDR.
7. **Account state.** NAV IDR 910,745.92; realized PnL IDR −80,532.42; drawdown 8.93%; leverage 0.303; 2 open positions — within limits (max drawdown 25%, max leverage 2, max open positions 6, max position 20% of NAV). Kill switch not armed in snapshot (`risk.killSwitch` false).