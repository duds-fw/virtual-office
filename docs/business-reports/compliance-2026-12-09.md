# Compliance Report — 2026-12-09

Source: `state/business-snapshot.json`, `docs/agency-decisions.md`. Date of snapshot: 2026-12-09.

## Status of this office

This office is not a licensed broker and does not present itself as one. Its trading desk is simulated on paper capital (IDR 1,000,000); under D14 it may place real orders only through a regulated broker, on a trade-only credential with no withdrawal rights, and only once the account is funded and the kill switch is exercised.

## Orders placed today

- `ord_mxfxk0h9001` — AAPL, equities, buy 0.0209789423 units @ IDR 6,513,811.90, notional IDR 136,652.88, filled. Risk approval (checked 1796808780908): warnings none; order 15.0% of NAV, post-gross 30.17% of NAV, post-leverage 0.303, drawdown 8.90%, tradesToday 0 at check. Backing strategy `AAPL-trend-fast10-slow20`, promoted by `quality_assurance` at 1796808779957.

## Orders refused today

None. `risk.tradesToday` = 1 and no order carries a refused status or a refusal record.

## Orders opening risk without a promoted strategy

None. The only order placed today carried a promoted strategy. In the full record every order with a null `backingStrategy`/`strategyId` is a reduce-only exit (XMRUSD, IWM, XOM, GLD, NVDA), i.e. it closes rather than opens risk.

## Gaps found

1. Security sign-off not granted; Deployment gate closed (F-01 no auth / wildcard CORS, F-02 gate trusts caller role, F-03 status bypass). No Deployment-phase task may be signed off until F-01/F-02/F-03 land and a re-review passes.
2. Strategy validation refused today: `XLE-trend-fast10-slow20` (out-of-sample Sharpe -1.27 < 0.5) and `XOM-trend-fast10-slow30` (out-of-sample Sharpe 0.34 < 0.5); both remain `research`, not promoted. `XLE-trend-fast10-slow30` has never been validated.
3. D14 live-trading authorisation has open items unsettled: committed rupiah amount, broker choice, FX cost allocation, Indonesian reporting/tax position; kill switch must be exercised before the first live order. No funding or credential is evidenced in the snapshot.
4. Offer pricing provisional: dashboard price 0.30 XMR is held pending segment research; `public/offer.html` not yet rebuilt under `task_qkbzck`, so page and approved prices do not agree.
5. `task_hkq6yi` "Integrate with upstream sprint-board API" remains blocked (upstream dependency not ready), no gate involved, escalated at L1.
6. Account state: NAV IDR 910,745.92, realized PnL IDR -80,532.42, drawdown 8.93%, leverage 0.303, 2 open positions — within limits (max drawdown 25%, max leverage 2, max open positions 6).