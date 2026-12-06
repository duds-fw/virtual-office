# Interoffice Exchange Design (Harbor)

## Purpose

This document defines the shared exchange directory used by `interoffice.js` to move signed envelopes between Foundry and Harbor. It is a design record for Harbor enablement; it does not introduce a new service. The existing implementation is the source of truth (`virtual-office/interoffice.js`, `virtual-office/ecosystem.js`, `virtual-office/docs/unified-office-ecosystem.md`).

## Exchange location and ownership

**Concrete path (default):** `/home/shared/interoffice-exchange`  
**Override:** `INTEROFFICE_EXCHANGE_DIR` (read by `interoffice.js:7-8`). Both offices must resolve to the same absolute path.

**Directory layout (created on demand by `dir()` / `send()` / `markProcessed()`):**

| Path | Writer (owner of contents) | Reader | Purpose |
|---|---|---|---|
| `<exchange>/foundry_to_harbor/` | Foundry | Harbor | Foundry-originated envelopes awaiting Harbor pickup. |
| `<exchange>/harbor_to_foundry/` | Harbor | Foundry | Harbor-originated envelopes awaiting Foundry pickup. |
| `<exchange>/processed/foundry_to_harbor/` | Harbor (moves files in) | Operators / audit | Foundry→Harbor envelopes after Harbor has handled them. |
| `<exchange>/processed/harbor_to_foundry/` | Foundry (moves files in) | Operators / audit | Harbor→Foundry envelopes after Foundry has handled them. |

**Ownership model:** the exchange root is shared infrastructure; neither office "owns" the root exclusively. Each ledger directory is owned by its *sender* for writes (atomic `*.json` envelope files) and by its *receiver* for consumption (move to `processed/`). This matches the current code: `send()` writes into `${from}_to_${to}` (`interoffice.js:117-120`), `readAll()` reads `${from}_to_${to}` (`interoffice.js:128-141`), and `markProcessed()` renames from the ledger into `processed/${from}_to_${to}` (`interoffice.js:144-154`).

**Office identities (fixed):** `OFFICES = {'harbor','foundry'}` (`interoffice.js:12`). Harbor runs at `/home/stocks/virtual-office` (port 9013); Foundry runs at `/home/opencode/virtual-office` (port 9012) (`office-context.js`, `docs/unified-office-ecosystem.md`).

## Access model (filesystem vs API)

**Chosen model: shared filesystem (direct file I/O).**

**Justification against existing implementation:**

- `interoffice.js` is a synchronous filesystem module: `fs.mkdirSync`, `fs.writeFileSync` + `fs.renameSync` for atomic publish, `fs.readdirSync`/`fs.readFileSync` for reads, `fs.renameSync` for processed moves (`interoffice.js:30-34, 88-92, 128-154`). There is no network client/server surface in the module.
- Integrity and authenticity are enforced at the envelope level, not by transport: HMAC-SHA256 over the canonical envelope (excluding `signature`) using `INTEROFFICE_BRIDGE_SECRET` (`interoffice.js:36-67, 98-116`). `readAll()` drops unverifiable/broken files silently and keeps broken files on disk (`interoffice.js:134-139`), which fits a file-drop model.
- The ecosystem polls the filesystem on an interval (`interofficePollMs`, default 15000 ms) via `interofficeTick()` (`ecosystem.js:99, 578-600, 829-836`). It dedupes by envelope id in persisted state (`ecosystem.js:584-588`) and marks processed after handling (`interoffice.js:144-154`, `ecosystem.js:596`).
- The two offices already share a host-level boundary in deployment (Foundry under `/home/opencode`, Harbor under `/home/stocks`). A shared directory is the smallest mechanism that matches the existing code and requires no new service, port, or auth layer.
- An API transport would require a new sender/receiver service, availability management, retries, and an auth surface that duplicates the existing signed-envelope guarantee. That contradicts "do not invent new services" and would not interoperate with the current `send/readAll/markProcessed` contract.

**Non-goals:** no HTTP broker, no queue daemon, no database. Cross-office HTTP remains limited to the existing office APIs; the exchange itself is file-based.

## Initialization procedure

Perform these steps once per host (or once per shared mount) before enabling Harbor interoffice traffic. Commands are illustrative; use the host's user/group names that run the two office processes.

1. **Confirm identities and paths.**
   - Foundry: `OFFICE_ID=foundry`, root `/home/opencode/virtual-office`.
   - Harbor: `OFFICE_ID=harbor`, root `/home/stocks/virtual-office`.
   - Decide the exchange path (default `/home/shared/interoffice-exchange`). If non-default, set the same `INTEROFFICE_EXCHANGE_DIR` in both offices' runtime environments.

2. **Create the exchange root.**
   - `mkdir -p /home/shared/interoffice-exchange`
   - Ensure the root is on storage visible to both office processes (same host or a shared mount with consistent POSIX rename semantics, required for atomic publish/move).

3. **Set permissions/ownership (least privilege that still allows both writers).**
   - Create a shared group (example: `interoffice`) containing the Foundry service user and the Harbor service user.
   - `chown root:interoffice /home/shared/interoffice-exchange` (or a dedicated service owner).
   - `chmod 2770 /home/shared/interoffice-exchange` (setgid so new subdirs inherit the group; group read/write/execute, no world access).
   - Verify both users can create and rename files inside the root: `su - <foundry-user> -c 'touch /home/shared/interoffice-exchange/.rwtest && rm -f /home/shared/interoffice-exchange/.rwtest'` and repeat for the Harbor user.

4. **Provision the shared secret (required).**
   - Generate a strong random secret (32+ bytes, hex or base64) and set `INTEROFFICE_BRIDGE_SECRET` to the same value in both offices' environments.
   - `interoffice.js` refuses to send/read without it (`requireSecret()`, `interoffice.js:94-97, 100, 124`). The ecosystem will log failures if the secret is missing/mismatched.

5. **Create ledger directories (optional but recommended; code also creates them lazily).**
   - `mkdir -p /home/shared/interoffice-exchange/foundry_to_harbor`
   - `mkdir -p /home/shared/interoffice-exchange/harbor_to_foundry`
   - `mkdir -p /home/shared/interoffice-exchange/processed/foundry_to_harbor`
   - `mkdir -p /home/shared/interoffice-exchange/processed/harbor_to_foundry`
   - Re-apply group/sgid as needed: `chgrp -R interoffice /home/shared/interoffice-exchange && chmod -R 2770 /home/shared/interoffice-exchange`.

6. **Start/enable both offices with interoffice configured.**
   - Foundry: interoffice enabled by default unless `INTEROFFICE_ENABLED=false` (`server.js` env handling; ecosystem wired with `interoffice`).
   - Harbor: same module/contract; ensure its runtime points at the same `INTEROFFICE_EXCHANGE_DIR` and `INTEROFFICE_BRIDGE_SECRET` and that its ecosystem starts interoffice polling (`ecosystem.start()` / `interofficeTick()`).

7. **Smoke-check the path from each side.**
   - From Foundry, confirm the module resolves the expected dir: `node -e "console.log(require('./interoffice').EXCHANGE_DIR)"` (run in `/home/opencode/virtual-office`).
   - From Harbor, confirm the same value resolves to the same shared location.
   - Send a test envelope only in a controlled test context; for production, prefer the ecosystem status/tick endpoints below.

## Monitoring approach

**What to watch (signals):**

- **Ledger backlog:** files accumulating in `<exchange>/foundry_to_harbor/` or `<exchange>/harbor_to_foundry/` (unprocessed envelopes). A healthy system drains these; growth indicates the receiver is not polling or is failing.
- **Processed growth:** files appearing under `processed/<from>_to_<to>/` confirm successful handling (`markProcessed()` ran).
- **Stuck tmp files:** `*.tmp-*` files lingering in ledgers indicate interrupted atomic writes (crash mid-send). Occasional none is expected; persistent accumulation is a fault.
- **Signature/parse failures:** `readAll()` silently skips unverifiable/broken envelopes (`interoffice.js:134-139`), and `interofficeTick()` catches per-envelope handler errors, logs, and still marks processed (`ecosystem.js:591-597`). Monitor office logs for `interoffice ... failed` / `interoffice tick crashed`.
- **Secret mismatch/missing:** `INTEROFFICE_BRIDGE_SECRET is not set` errors from `send/readAll` (`interoffice.js:94-97`).
- **Polling liveness:** ecosystem `interoffice` timer running and `interofficePollMs` cadence (default 15000 ms; `ecosystem.js:99, 829-836`).

**Failure signals (actionable):**

| Signal | Likely cause | First response |
|---|---|---|
| Ledger files grow, processed does not | Receiver down, polling disabled, or handler crash loop | Check receiver health, logs, and `GET /api/ecosystem/status` on receiver. |
| `INTEROFFICE_BRIDGE_SECRET is not set` | Missing env in one/both offices | Provision same secret in both runtimes; restart/reload env. |
| Envelopes never consumed but no errors | Secret mismatch (sender signs, receiver cannot verify) | Compare secrets; confirm `verify()` conditions (`interoffice.js:53-67`). |
| `EACCES`/`EPERM` on mkdir/write/rename | Wrong ownership/mode or cross-device rename | Fix group/mode; ensure exchange is one filesystem (rename must be atomic). |
| Many `*.tmp-*` leftovers | Sender crashes during write | Investigate sender stability; safe to delete stale tmp files older than a grace window. |
| Duplicate handling concerns | Re-delivery after missed dedupe state | Confirm receiver persists ecosystem state (`state/ecosystem.json`) and `seen` ids (`ecosystem.js:112-138, 584-588`). |

**How to confirm health:**

1. **Ecosystem status (both offices):** `GET /api/ecosystem/status` (authenticated). Confirm `interoffice.peer` is the expected peer, `interoffice.running` is `true`, and `stats.crossSent/crossRecv` advance over time (`ecosystem.js:844-857`).
2. **Manual tick (controlled):** `POST /api/ecosystem/interoffice/tick` on the receiver to force a poll; expect `{ handled: <n> }` (or `skipped: 'no_interoffice'` if not configured) (`ecosystem.js:578-600`, route exposed via `ecosystem-routes.js`).
3. **Filesystem check:** list ledgers and processed dirs; healthy steady-state is empty or near-empty ledgers and monotonically growing processed archives.
4. **End-to-end probe:** in a non-production window, send one signed test message via the existing `interoffice.send()` contract and confirm it appears in the sender ledger, then is moved to `processed/` after the receiver tick.
5. **Log review:** no repeated `interoffice tick crashed` / per-kind handler failures; audit entries record `interoffice.sent` / `interoffice.received` (`ecosystem.js:370, 593, 609`).

## Operational notes (grounded in code)

- Envelope kinds are allow-listed (`MESSAGE_KINDS`, `interoffice.js:13-28`). Ecosystem-owned kinds are `employee_message`, `meeting_turn`, `task_delegation`, `task_delegation_result` (`ecosystem.js:37`); office inboxes own project kinds (see `docs/unified-office-ecosystem.md`).
- `markProcessed()` is a rename, not a delete: processed envelopes remain for audit (`interoffice.js:150-153`). Plan periodic archival/rotation of `processed/` outside this module (operational hygiene; no code change required).
- The exchange provides authenticity (HMAC) and at-most-once handling per receiver state (`seen` map), not global exactly-once delivery. Handlers should remain idempotent.
- Do not expose the exchange directory over HTTP or add a broker; extend `interoffice.js` only if the transport contract itself must change.

## Acceptance / verification

This is a **doc-only deliverable** (no runtime code changed). Verification is the orchestrator's consistency check:

```sh
node /home/opencode/virtual-office/tools/sop-consistency-check.js
```

The command should exit successfully (no new SOP/code consistency violations introduced by this document). The orchestrator may also confirm the file exists at `virtual-office/docs/interoffice-harbor-exchange-design.md` and matches the exchange contract described by `interoffice.js` and `ecosystem.js`.