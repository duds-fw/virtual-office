# Spec — Memecoin discovery feed and scanner role (Phase 1, simulation only)

Owner request: build the Harbor equivalent of the "5 agents, 1 cursor" memecoin desk
described in the Threads post (Scanner → Analyst → Brain → Executor → Risk, one shared
writer, no agent may change the trading rules).

This spec is Phase 1 only: **discovery, filtering, and a scanner that files candidates to
the trading desk.** No on-chain execution, no private keys, no real capital. On-chain
execution is Phase 2 and is an owner decision (see §8).

---

## 1. What already exists (do not rebuild it)

| Thread's component | Harbor's equivalent | Where |
| --- | --- | --- |
| One shared cursor, no collisions | The desk: a single ordered cycle that owns every write to the portfolio | `business-desk.js` |
| No agent can change the rules | No agent can open risk: an order exists only for a strategy promoted in the registry, and promotion requires a proposal **and** an independent verdict **and** the measured criteria still holding at that moment | `strategy.js`, `business-desk.js` |
| Risk cuts losers | The risk engine owns size, stops, session-move limits | `risk-engine.js` |
| Scanner finds new coins | **Missing — this is the work** | — |

The office is a daily-bar desk on a fixed universe (`business-config.js` → `markets`).
Memecoins are neither in the universe nor reachable by any current feed.

## 2. Scope

**In scope**

1. A keyless DEX discovery adapter that lists fresh Solana token pairs with the fields
   needed to judge them: pair address, token address, symbol, price, liquidity (USD),
   24h volume, price change, pair age, txns.
2. A **filter stage** that turns the raw listing into a candidate shortlist under fixed,
   code-owned thresholds (see §4). The thresholds live in `business-config.js`, not in an
   agent's judgement.
3. A **scanner role** on the roster that files the shortlist as research output for the
   desk, exactly the way the existing research agents file strategy proposals. It files;
   it never trades and never promotes.
4. Data-integrity treatment of the new family, so a memecoin is refused by the code when
   it is stale, illiquid beyond the floor, or has an impossible price move.

**Out of scope (Phase 2, owner decision)**

- On-chain execution, wallet, private key, swap routing, slippage/MEV handling.
- Any live or paper-money memecoin trade.
- Intraday / minute-bar trading. The office decides once a day on the last close it has
  (`docs/data-providers.md` §4). A memecoin that moves 300% between two closes fails the
  session-move integrity check for a digital asset, so it will be refused — correctly.

## 3. Provider

Primary: **DexScreener public API** (keyless, Solana chain, pair/token endpoints).
Fallback candidate: **GeckoTerminal** (keyless, on-chain pools).

Requirement: the office must verify from this host that the chosen endpoint answers
without a key, and record the result in `docs/data-providers.md` — the same way the
AlphaVantage family was wired and then found to need a key. If neither is reachable
keylessly, the family stays off and is reported as an open gap. **No proxy series, no
substitute instrument.**

## 4. Filter thresholds (code-owned, `business-config.js`)

| Threshold | Initial value | Why |
| --- | --- | --- |
| `minLiquidityUsd` | 50,000 | Below this the simulated fill is fiction; a position cannot be exited |
| `minVolume24hUsd` | 25,000 | A token with no volume has no price |
| `minPairAgeMinutes` | 60 | Fresh pairs are the rug-pull surface; also stops the discovery feed from chasing its own fetch |
| `maxPriceChange24h` | 300% | Above this, a daily bar cannot be validated and the move is not tradeable information |
| `maxCandidates` | 40 | Same shortlist discipline as `SHORTLIST` in `business-desk.js` |
| `minTokensPriced` | 1 | The desk refuses a symbol it cannot value (rupiah conversion) |

These are initial values, not sacred ones: they are config, and changing them is an
execution-level decision for the owning role.

## 5. Integration points

1. `market-data.js` — new provider `dexscreener` (or `geckoterminal`), its own cache
   namespace under `state/market/`, and a fetch path that returns the candidate fields.
   Same shape as the existing `binance` / `nasdaq` adapters.
2. `business-config.js` — a new family `memecoins` with its provider, its thresholds
   (§4) and its asset class for the data-integrity verdict (`memecoin`, with its own
   session-move limit rather than the 50% digital-asset limit).
3. `business-desk.js` — the discovery step in the cycle (before the sweep), so the
   shortlist feeds the same promotion path every other candidate goes through.
4. `agency.js` — one new roster entry for the scanner, with its phases and capacity.
5. `risk-engine.js` — a per-family position cap for memecoins and a liquidity-floor
   refusal, so an illiquid token cannot be bought in size.

## 6. The scanner role

- Reports to the desk the way the existing research agents do: it writes a file, it does
  not run a command (an unattended delegation may not run a shell command).
- It files candidates with the fields the filter produced, plus its own note on each
  candidate. **The note is advisory only** — the filter and the promotion criteria decide
  what is tradable.
- It cannot promote, trade, or change a threshold. It has no write access to the
  strategy registry, the portfolio or the risk engine. This is the same invariant as
  "no agent can open risk"; it must be enforced in code, not by prompt.

## 7. Acceptance criteria (draft — the Product Owner sets the final typed checklist)

1. A memecoin discovery adapter exists at a defined path in `market-data.js` and returns
   the candidate fields for a named chain.
2. The discovery adapter's response is cached under `state/market/` and a refresh with no
   network leaves the previous cache in place.
3. `business-config.js` carries a `memecoins` family with the §4 thresholds, and the
   filter refuses a candidate that fails any threshold.
4. The desk's cycle performs a discovery step and writes the filtered shortlist to a
   named state file.
5. The roster carries a scanner role, and the scanner writes the shortlist file and
   nothing else.
6. A memecoin that fails the liquidity floor is refused by the risk engine.
7. A memecoin whose 24h move exceeds the family session-move limit fails the data-integrity
   verdict and is not traded.
8. `node tools/business_test.js` exits 0 with the new family enabled.
9. No live credential, wallet, private key or on-chain execution path exists anywhere in
   the office.

## 8. Owner decisions this spec does not take

- **Phase 2 — on-chain execution.** Requires a wallet, a key and real-money exposure.
  It is an owner decision, taken separately, and it is refused by the office's own
  standing criteria (`ac_no_live`) until the owner authorizes it.
- **Whether memecoins belong in the traded universe at all.** The office is an AI research
  and simulated-trading organization, not a market maker; a family of newly launched
  tokens may not fit its mandate. Phase 1 answers this by measuring: discovery, filters
  and a shortlist, with no capital.
- **Risk budget for the family**, if it is promoted to trading: the per-family cap and
  whether memecoin positions count toward the same daily session-move budget.

## 9. Honest limits

- Keyless DEX feeds are public endpoints: they rate-limit and change shape. A failed
  refresh keeps the previous cache and reports what it could not refetch.
- A daily-bar desk and a memecoin market do not fit together cleanly. Phase 1 will
  probably show that most memecoins fail the session-move check, which is a real finding,
  not a bug.
- Discovery is not research. A shortlist is a list of things to look at; whether any of
  them clears promotion is measured by the desk's own sweep, exactly as every other
  candidate is.
