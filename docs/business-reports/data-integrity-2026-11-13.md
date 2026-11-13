# Market Data Integrity — 2026-11-13

Source: `state/business-market.json` (generatedAt 2026-11-13). 27 instruments total.

## Non-tradable instruments (1)

### CL (WTI crude) — futures market, provider alphavantage
- Recorded reason: `"30.7% of expected sessions missing"` — quantified: `missingSessions: 47` against `bars: 106` (≈153 expected sessions; 47/153 = 30.7%, vs 10% cap ⇒ max ~15 missing allowed).
- Other checks pass: `ageDays: 2` (fresh), `longestHole: 3` (≤5), `longestFlatRun: 0`, `maxMovePct 4.3%` vs crypto-class limit 0.5, `currency: USD` (valuable in IDR).
- Failing-since date: **not recorded.** The `reasons[]` entries carry no dates and the file has no history field, so duration of failure cannot be established from this file.
- What fixing CL needs: the file records **no premium-tier field and no required-session count**. `gaps[]` lists futures as requiring `ALPHAVANTAGE_API_KEY` ("Traditional futures feed needs one provider key"), but does not name a tier. From the numbers only: coverage must improve from 47 missing (30.7%) to ≤10% ⇒ at least ~32 of 153 expected sessions must be recovered, or history rebuilt from a longer window (CL's series starts 2026-06-12, shortest in the file).
- Data oddity (factual): CL's `assetClass` is `"crypto"` with `maxMoveLimitPct: 0.5`, matching Binance crypto instruments rather than a commodities limit. The file records no reason for this.

## Degradation watch on tradable instruments

No tradable instrument is breaching or clearly approaching a threshold:
- Nasdaq (8 stocks, 6 ETFs, 2 indices): `missingSessions: 10` / 293 bars ≈ 3.4% (cap 10%); `longestHole: 1` (cap 5); `longestFlatRun ≤ 1`; worst `maxMovePct` 15.5% (MSFT) vs 30% limit; `ageDays: 2`.
- Frankfurter FX (5 pairs): `missingSessions: 6` / 298 ≈ 2%, `longestHole: 2` (cap 5, half the allowance — nearest to a threshold but not approaching), `ageDays: 1`.
- Binance crypto/perps (4 + 2): 0 missing, 0 holes, flat runs ≤1, worst `maxMovePct` 24.4% (SOL) vs 50% limit.
- XAUUSD (alphavantage): 3/99 missing ≈ 3%, all checks pass — currently tradable despite the provider gap note.

## Failure trace

Single-instrument failure, not systemic: CL is the only non-tradable instrument. It shares provider (alphavantage) and market (futures) with XAUUSD, which passes, so the failure is CL-specific coverage, not provider-wide. No asset-class pattern: equities, ETFs, indices, FX and crypto are all clean. The `gaps[]` note ties the futures feed to one missing provider key.

## Disclaimer
Simulated-trading research office; not a licensed broker. Facts above are from the state file only; absent fields are stated as absent.
