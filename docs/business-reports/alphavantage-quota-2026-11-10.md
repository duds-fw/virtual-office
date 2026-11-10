# AlphaVantage free-tier pacing and quota headroom — 2026-11-10

Task: task_womlfh — "AlphaVantage calls collide with the free-tier burst limit,
so CL never refreshes".

## What was wrong

1. The adapter paced every AlphaVantage call at exactly 1000 ms. Measured
   live: two requests 1000 ms apart still drew the provider's rate-limit
   note; 1500 ms was served every time. The advertised one-second line is
   enforced from the provider's side, so the office needs headroom above it.
2. Pacing state lived in process memory. The server (which runs the desk
   every `refreshHours = 6` hours) and a hand-run `market-data.js refresh`
   are two processes on one key, and neither could see the other's slot.
3. The premium gate test (`/premium|outputsize/`) also matched the
   provider's throttle note, which advertises the premium URL: a throttled
   key was misread as a gated one, retried on compact inside the same burst
   window, and spent a second call of the quota to get the same refusal.
4. The entitlement (free tier = compact only) was settled per refresh, so
   every refresh paid one full-history probe that the free tier always
   refuses.

## What changed (market-data.js)

- Default gap raised to **1500 ms** (`ALPHAVANTAGE_MIN_INTERVAL_MS`, still
  overridable for the harness).
- The slot is published to `state/market/.alphavantage-pace.json` before
  each request, so every process on this host paces against the same clock;
  an unwritable file degrades to in-process pacing, never to a failed fetch.
- Throttle note vs premium gate are told apart by the provider's own words;
  a throttled key is reported as throttled and is **not** retried.
- The entitlement is settled **once per process** (and re-settled on a key
  change): no refresh re-probes a tier the key is known to have.

## Measured calls per refresh (the number the task asked for)

| case | calls | composition |
|---|---|---|
| cold refresh (first AlphaVantage calls of a process) | 3 | 1 full probe (refused, settles compact) + CL + GC |
| warm refresh (same process, later refreshes) | 2 | CL + GC, no probe |

Cadence: `refreshHours = 6` → 4 scheduled refreshes per day.

- Server process, one day without restart: 1 probe + 4 × 2 = **9 calls/day**.
- Each additional process (a CLI verification run) costs 1 probe + 2.
- Quota: **25 calls/day** → at least **13 calls/day of headroom** under the
  scheduled cadence, even counting one CLI verification run (+3).
- One of the two warm calls is GC, which the provider rejects as an invalid
  symbol; that call disappears if the owner changes the futures universe
  under decision dec_i55f1 (out of scope here — the adapter does not
  substitute a proxy for the real contract).

## Live verification (2026-11-10, real key, CLI refresh)

- `CL` — **OK**, bars=104, last=2026-11-09, all calls ≥ 1500 ms apart, no
  rate-limit note. This is the first successful CL refresh the office has
  recorded.
- `GC` — FAIL, `Invalid API call ... TIME_SERIES_DAILY`: the known
  out-of-scope symbol rejection, awaiting dec_i55f1.
- 27/28 instruments refreshed OK.

## Checks

- `node tools/business_test.js` — **156 passed, 0 failed**. AC17 now proves:
  a slot published by another process holds a refresh back; the default gap
  is 1500 ms; a known tier is never re-probed; a throttled key yields one
  call, reported as throttled.
- `node tools/sop-consistency-check.js` — **327 passed, 0 failed**.

## Deployment note

The office server `require`s market-data.js in-process at startup, so the
recurring desk refresh picks this fix up only after the office service is
restarted; until then the server's own refreshes still run the old pacing
(their failures degrade to stale data, they do not overwrite the cache).
