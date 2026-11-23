# Broker credential path — 2026-11-23

Task: `task_z6qqpo` (Operations, owner `dso`) — "Repair the broker credential path and prove paper trading end to end".

Boundary under test: `business-config.js` commits `boundaries.liveTrading` as the boolean `false` and
`realCapital: false`; the book is simulated. No live order has been placed by this office.

## 1. Finding — the credential path

`adapters/broker-adapter.js` reads `/home/stocks/live-secret/alpaca.secret` (key=value lines, tolerating
the `CliendId` key-name typo) and sends the pair as `APCA-API-KEY-ID` / `APCA-API-SECRET-KEY` to
`paper-api.alpaca.markets` (paper) or `api.alpaca.markets` (live). The file was present, the pair loaded,
and the health check reached Alpaca: **both** endpoints answered `HTTP 401 unauthorized`.

The on-host key is therefore dead or not the key the office believes it holds; the client side could not
classify the 401 as stale/rotated versus wrong account type. A host-wide scan placed the credential
material in exactly one file, the one above. Secret values are never printed here; the file is expected
to hold a key id and a secret under the `CliendId` / `ClientSecret` keys.

## 2. Repair — fail closed with a named reason

- Missing file → `BROKER_CREDENTIAL_MISSING`; unreadable file →
  `BROKER_CREDENTIAL_UNREADABLE`; no parsable `key=value` pair → `BROKER_CREDENTIAL_MALFORMED`;
  key or secret absent → `BROKER_CREDENTIAL_INCOMPLETE` (the keys found are listed in the reason).
- Upstream failures now carry `statusCode`, `endpoint` and `method`; a `401` is reported as
  `Alpaca API error 401 (unauthorized): <method> <path> at <endpoint> rejected the credential pair for
  key <fingerprint> — the key may be stale, rotated, or issued for a different Alpaca account; a fresh
  paper API key is the remedy`.

## 3. Proof — pending a fresh paper credential

After the repair, `healthCheck('paper')` and `healthCheck(true)` return `ok: false`, `statusCode: 401`,
`reason: broker_rejected` with the actionable message above; the simulation-mode health check is
unaffected and still returns `ok: true, mode: null`. The end-to-end paper proof (account status `ACTIVE`,
one order placed and filled in paper, the fill visible in the portfolio ledger and the daily report) could
not run: it requires a fresh paper credential, which the dead on-host key blocks.

## 4. Owner-facing live credential instructions

1. Create a fresh API key in the Alpaca developer console for the target trading account (paper key for
   the paper path, live key for the live path).
2. Place it in `/home/stocks/live-secret/alpaca.secret` as `CliendId=<key>` / `ClientSecret=<secret>`
   lines, keep the file mode `0600` and its directory `0700`, and keep the account's withdrawals
   disabled while the office holds no authorization to trade live.
3. Revoke the dead key from the Alpaca console and replace it in the file; the adapter caches for 60 s.

## 5. Recovery and rollback

The `liveTrading` flag stays at the boolean `false` (simulation). The recovery path is: replace the
credential pair in the secret file, re-run the health check, and only then consider `liveTrading: 'paper'`;
`true` is live trading and requires explicit owner authorization plus the compliance sign-off gate. No
live order was placed and no live endpoint was called with write intent during this repair.

Code change committed locally: `fix(broker): fail closed with named credential reasons and actionable Alpaca errors` — `176eb8f70f1d9cb5dd2cb610608e67a0061caeb3`.
