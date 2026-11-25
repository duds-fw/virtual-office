# Standing reconciliation — 2026-11-25 01:52

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795571529862). Simulated book, IDR. No state read beyond this file; no writes to state.

## NAV bridge (IDR)
- Capital: 1,000,000.0000000000
- Realised P&L: -63,738.22499143033
- Fees paid: -6,919.480564493683
- Unrealised P&L: -1,198.044191054091 (AAPL -2,236.6109531304432; GLD +1,038.5667620763525)
- Computed NAV (capital + realised - fees + unrealised): 928,144.2502530219
- Stated `account.nav`: 928,144.2502530223
- Difference: -4.0e-10 — floating-point, not a break.

## Cash bridge from fills (IDR)
- Sell proceeds (13 sell fills): 1,700,035.5227603775
- Buy cost (15 buy fills): -1,759,704.7594864645
- Net fill flow: -59,669.2367260870
- Less fees: -6,919.480564493683
- Computed cash (capital + net fill flow - fees): 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197
- Difference: -4.0e-10 — floating-point, not a break.

## Gross / net vs positions
- AAPL long value: 138,610.76855482318; GLD short value: -143,877.80101122064.
- Gross from positions (absolute values): 282,488.56956604382; stated `account.gross`: 282,488.5695660438; diff +2e-11.
- Net from positions (signed values): -5,267.032456397458; stated `account.net`: -5,267.032456397457; diff -1e-12.
- `nav - cash`: -5,267.0324563974, agrees with net to ~6e-11.
- Cross-checks: gross/nav = 0.3043584760548097 = stated leverage; (capital - nav)/capital = 0.0718557497469777 = stated drawdownPct.

## Counts and identifiers
- `account.openPositions`: 2; `positions` array length: 2 (AAPL, GLD). Match.
- `orders`: 28, all status "filled"; `fills`: 28. Match.
- Each of the 28 `fills[].orderId` resolves to exactly one order id; no duplicate or orphan ids.
- Position units match the latest same-direction fill per symbol (AAPL 0.02179093985297899 buy; GLD 0.023709775007278763 net sell).

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside an IDR-denominated `priceIdr` field (e.g. `fil_mwu2xtwj002`, priceIdr 5,883,337.14). Labelling defect only: arithmetic reconciles in IDR; no numeric conversion was applied or implied.

## Verdict
RECONCILED — all bridges and counts agree; largest discrepancy ~4e-10 (float noise); one currency-label defect noted above.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
