# Open Positions Review — 2026-11-20

**Desk:** Execution Trader (`trader`) · **Evidence:** `state/business-snapshot.json` only (`date: "2026-11-20"`, `generatedAt: 1795136230697`). No external or inferred data used.

## Scope

The book holds exactly **one** open position: `account.openPositions = 1` and `positions[]` has one element. All figures below are the snapshot's own values; percentages are derived from those values.

Account context: NAV **IDR 933,543.7251**, cash **IDR 793,349.0485**, gross **IDR 140,194.6766**, leverage **0.1502**, realised P&L **-IDR 59,725.2832**, fees paid **IDR 6,078.2888**, drawdown **6.6456%**.

## Open position 1 — AAPL

| Field | Value |
|---|---|
| Instrument | AAPL, market `equities` |
| Direction / size | long (`buy`), **0.02179093985297899** units |
| Entry fill | `fil_mwd8hwod006` ← order `ord_mwd8hwod005`, buy, **0.02179093985297899** units @ **IDR 6,463,575.25**, notional **IDR 140,847.3795**, at epoch **1794468977581** |
| Current mark | **IDR 6,433,622.30** |
| Position value | **IDR 140,194.6766** (**15.02%** of NAV; `maxPositionPct` = 20%) |
| Unrealised result | **-IDR 652.7029** = **-0.4634%** of entry notional (**-0.4656%** of current value, **-0.0699%** of NAV). Price move: -IDR 29,952.95 (-0.4634%) from entry. |

### Why it is open

The entry order's reason is `"AAPL-trend-fast10-slow20: target weight 1.00"` — a long entry on an up-trend signal from the 10/20 crossover, sized at the desk's 15%-of-NAV target (`orderPctOfNav = 0.15005`, `postPositionPctOfNav = 0.15005`). It was not closed by the subsequent sell at 6,463,575.25 (`ord_mwd8hwme003`, 0.0228038305 units), which flattened the *prior* lot; the current 0.0217909399-unit lot is the replacement entry. Today's decision record still reads `"AAPL-trend-fast10-slow20" / "skipped" / "already at target"`, i.e. the strategy continues to ask for the long and there is no exit signal on 2026-11-20.

### Promoted strategy behind it

**`AAPL-trend-fast10-slow20` — "AAPL 10/20 Trend Crossover"** (`market: equities`, `symbols: [AAPL]`, `type: trend`, `params: {fast: 10, slow: 20}`, thesis `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-11.md`). It is **currently `status: promoted`**, `promotedAt: 1795136230488`, `promotedBy: quality_assurance`, `demotedAt: null`, with `validation.result: "pass"` (sharpe 1.1559, held-out sharpe 1.6678, 40 trades / 11 held-out, max drawdown 12.37%). This is a promoted strategy; the position is **not** an orphan.

Note for the record: `promotedAt` (1795136230488) sits **209 ms before** the snapshot's `generatedAt` (1795136230697), so the promotion is dated to this snapshot run, roughly 7.7 days after the entry fill (1794468977581). The entry order carries no explicit `strategyId` / `riskApproval.backingStrategy` block (unlike the IWM reopen `ord_mwn41qbt001`); the position-to-strategy tie is established by the entry reason string plus the strategy's present `promoted` status.

### What would make me close it

1. **Strategy signal reversal (primary).** When the 10-bar fast MA crosses below the 20-bar slow MA the target weight changes sign; the desk would sell the full 0.0217909399 units to weight 0. The identical trigger closed the previous AAPL lot — `ord_mwd8hwme003`: `"AAPL-trend-fast10-slow20: target weight changed sign"`, `reduceOnly: true`, at IDR 6,463,575.25. No such signal is present today (`decisions[]` = `skipped / already at target`).
2. **Strategy demotion.** The desk's established response to a demoted backing strategy is an immediate flatten — precedent `ord_mwk6t684001` (XOM): `"orphan exit: strategy \"XOM-trend-fast30-slow40\" is not promoted"`, `reduceOnly: true`. Demotion of `AAPL-trend-fast10-slow20` would therefore close this lot even without a price signal.
3. **Risk override.** `risk.killSwitch` is currently `false`; a kill-switch activation, or a breach of `maxDrawdownPct` 0.25 (current 6.65%), `maxDailyLossPct` 0.05, `maxPositionPct` 0.2 (current 15.02%) or `maxLeverage` 2 (current 0.15) would force an exit regardless of signal.

## Finding — positions without a promoted strategy

**None in the current book.** The only open position (AAPL) is backed by a promoted strategy. The snapshot's enforcement is visible in history: the XOM lot was flattened precisely because its strategy was not promoted (`ord_mwk6t684001`), so there is no orphan position that "should not exist" to report. The XOM exit is a closed fill, not an open holding, and is excluded from the open book.

`promotions: []`, `demotions: []`, `risk.tradesToday: 0` — no promotion or demotion events are queued in this snapshot, and no trade was taken today.

## Evidence index (snapshot line numbers)

`account` 8–18 · `positions[0]` 20–28 · entry order `ord_mwd8hwod005` 210–239 · prior AAPL exit `ord_mwd8hwme003` 240–267 · XOM orphan exit `ord_mwk6t684001` 97–121 · entry fill `fil_mwd8hwod006` 806–816 · `risk` 1005–1020 · strategy `AAPL-trend-fast10-slow20` 1876–1960 · `decisions` 2221–2234 · `promotions`/`demotions` 2235–2236.
