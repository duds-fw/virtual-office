# Standing liquidity — 2026-11-06 19:15

- No execution slippage: every fill matched its order price; open positions remain live and marked.
- Account has IDR 523,032.56 cash (55.9% of NAV), gross exposure 75.0%, leverage 0.75x — below the configured 100% gross / 2.0x leverage limits.
- Market-data exceptions: GC (futures) has no cached series and is not tradable; CL (futures) has 45 missing sessions (~31% of expected), a 3-bar hole, and 3-day stale data. COMP and NDX are 2 days stale (latest 2026-11-04). All other instruments are marked tradable with at most 10 missing sessions.
- Spread proxy shows no widening: BTCUSDT vs BTCUSDT-PERP basis 39.11 USDT (-0.051%); ETHUSDT vs ETHUSDT-PERP basis 0.82 USDT (-0.037%).
- Router note: JPM-mean_reversion was skipped because its order notional is below the IDR 5,000 minimum floor; no other strategy was liquidity-blocked.
No line-item spread change beyond the above.
