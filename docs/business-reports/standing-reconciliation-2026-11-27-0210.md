# Standing Settlement Patrol — 2026-11-27 02:10

**Verdict: CLEAR** — Snapshot is internally consistent; no settlement/cash integrity anomalies detected from available fields.

## Snapshot facts (source: `/home/stocks/state/business-snapshot.json`)
- **generatedAt:** 1795713729967 (2026-11-27)
- **NAV:** 933,129.8688 IDR
- **Cash:** 933,411.2827 IDR
- **Net:** -281.4139 IDR
- **Gross:** 284,509.0441 IDR (**30.49% NAV**)
- **Leverage:** 0.3049x
- **Drawdown:** 6.687% (`drawdownPct` 0.06687013119910623)
- **Realized PnL:** -63,738.2250 IDR
- **Fees paid:** 6,919.4806 IDR
- **Orders/Fills:** 28 / 28
- **Positions:** 2 (AAPL buy 142,113.8151; GLD sell 142,395.2290)
- **tradesToday:** 0
- **killSwitch:** false
- **Refusal count:** 0 (no top-level refusal field; no refusal markers observed in snapshot)

## NAV identity check
Signed position value = +142,113.81510858733 (AAPL buy) + (-142,395.22901711328) (GLD sell) = **-281.41390852595 IDR**.  
**cash + signed position value = 933,411.2827094197 + (-281.41390852595) = 933,129.86880089375 ≈ NAV 933,129.8688008938. PASS.**

## Capital bridge
Bridge: `1,000,000 + realizedPnl - feesPaid + unrealized = NAV`.  
1,000,000 + (-63,738.22499143033) - 6,919.480564493683 = **929,342.2944440760**.  
Unrealized from positions = 1,266.4356006336873 + 2,521.138756183727 = **3,787.5743568174143**.  
Bridge NAV = 929,342.2944440760 + 3,787.5743568174143 = **933,129.8688008934 ≈ NAV. PASS.**

## Integrity / missing-field notes
- **Settlement/cash integrity issues:** None detected from available fields; NAV identity and capital bridge reconcile.
- **Refusals:** 0 observed; no explicit refusal ledger in snapshot — **NOT ASSERTED** as comprehensive refusal history.
- **Missing/not reconstructable fields:** `opening-cash` **NOT RECONSTRUCTABLE** (not present); `cash-ledger` **NOT RECONSTRUCTABLE** (not present); `peak NAV` **NOT ASSERTED** (only drawdownPct present); `day-loss` **NOT RECONSTRUCTABLE/NOT ASSERTED** (no daily PnL/loss field present).

## Baseline comparison
Baseline (gen 1795712530099 / 1795713129964): NAV 933,129.8688, cash 933,411.2827, net -281.4139, gross 284,509.0441 (30.49%), lev 0.3049x, dd 6.687%, realized -63,738.225, fees 6,919.4806, tradesToday 0, killSwitch false, 28 orders/28 fills, 2 positions, 0 refusals.  
**Current vs baseline:** generatedAt advanced to 1795713729967; **no material change** in NAV/cash/net/gross/leverage/drawdown/realized/fees/trades/orders/fills/positions/killSwitch/refusals.