'use strict';
/**
 * subscriber-registry.js — proof of confirmed incoming payments, and nothing else.
 *
 * Boundary-safe scaffolding. This module never collects money, never moves it,
 * and never routes a payment. It has no wallet key, no signing capability and
 * no network client of its own. The owner's receive address is read from
 * business-config.js at the moment a payment is checked; it is passed to the
 * verifier and is never stored in this registry.
 *
 * INVARIANT (a): no entry is written unless the injected read-only verifier
 * returns exactly true for verifier(txid, address, amount). The default
 * verifier FAILS CLOSED — it returns false and makes NO network request. A real
 * read-only explorer lookup must be injected explicitly by an authorized caller
 * (recordConfirmedAsync exists for verifiers that need to await a lookup). A
 * claim, an intent to pay, a flag or a pasted txid is never income; only a
 * confirmed payment is.
 *
 * INVARIANT (b): this registry has no customer deposit address, no pooled-wallet
 * field and no payment-routing code. A row is built from a whitelist: subscriber
 * reference, plan, amount, txid, confirmation evidence and a timestamp. Nothing
 * else is persisted, so a deposit address or a routing rule cannot creep in.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');

const OFFICE_ROOT = process.env.AGENCY_ROOT || path.join(__dirname);
const REPORT_DIR = process.env.AGENCY_REPORT_DIR
  ? path.resolve(process.env.AGENCY_REPORT_DIR)
  : path.join(OFFICE_ROOT, 'docs', 'business-reports');
const DATA_DIR = path.join(REPORT_DIR, 'data');
const REGISTRY_FILE = path.join(DATA_DIR, 'subscribers.json');

/**
 * The default verifier: fail closed.
 *
 * It makes no network request of any kind. Until a real read-only explorer
 * lookup is supplied by an authorized caller, no payment can be confirmed and
 * no subscriber can be registered.
 */
function failClosedVerifier(txid, address, amount) {
  void txid;
  void address;
  void amount;
  return false;
}

/** Read the registry. A missing or damaged file is an empty registry, not an error. */
function list() {
  if (!fs.existsSync(REGISTRY_FILE)) return [];
  try {
    const body = JSON.parse(fs.readFileSync(REGISTRY_FILE, 'utf8'));
    return body && Array.isArray(body.subscribers) ? body.subscribers : [];
  } catch (e) {
    return [];
  }
}

/** Write the whole registry through a temporary file, as the other registries do. */
function save(entries) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${REGISTRY_FILE}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify({ subscribers: entries }, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, REGISTRY_FILE);
}

function validEntry(entry) {
  return Boolean(
    entry &&
    typeof entry === 'object' &&
    typeof entry.subscriberRef === 'string' && entry.subscriberRef.trim() &&
    typeof entry.plan === 'string' && entry.plan.trim() &&
    Number.isFinite(Number(entry.amount)) && Number(entry.amount) > 0 &&
    typeof entry.txid === 'string' && entry.txid.trim() &&
    typeof entry.evidence === 'string' && entry.evidence.trim()
  );
}

/** Commit a row only after the caller's verifier has returned exactly true. */
function commitConfirmed(entry) {
  const entries = list();
  if (entries.some((e) => e.txid === entry.txid)) {
    return { ok: false, reason: 'duplicate_txid' };
  }

  // The whitelist is INVARIANT (b) in code: only these six fields are stored.
  const row = {
    subscriberRef: entry.subscriberRef,
    plan: entry.plan,
    amount: Number(entry.amount),
    txid: entry.txid,
    evidence: entry.evidence,
    recordedAt: new Date().toISOString(),
  };
  entries.push(row);
  save(entries);
  return { ok: true, entry: row };
}

/**
 * Register a subscriber only for a payment the verifier confirms.
 *
 * `verifier` is injected, read-only, and called with (txid, address, amount),
 * where address is the owner's recorded receive address read from config now —
 * never a customer deposit address generated here. The caller supplies the
 * confirmation evidence; this module does not go looking for it. Use
 * recordConfirmedAsync when the verifier must await a real read-only lookup.
 */
function recordConfirmed(entry, verifier = failClosedVerifier) {
  if (!validEntry(entry)) return { ok: false, reason: 'invalid_entry' };
  if (typeof verifier !== 'function') return { ok: false, reason: 'verifier_required' };

  const address = config.wallet.address;
  if (verifier(entry.txid, address, Number(entry.amount)) !== true) {
    return { ok: false, reason: 'payment_unconfirmed' };
  }
  return commitConfirmed(entry);
}

/**
 * Same contract as recordConfirmed, for a verifier that performs a real
 * read-only explorer lookup and therefore returns a promise. The awaited
 * verdict must still be exactly true; a flag or a pasted txid is not evidence.
 */
async function recordConfirmedAsync(entry, verifier = failClosedVerifier) {
  if (!validEntry(entry)) return { ok: false, reason: 'invalid_entry' };
  if (typeof verifier !== 'function') return { ok: false, reason: 'verifier_required' };

  const address = config.wallet.address;
  const verdict = await verifier(entry.txid, address, Number(entry.amount));
  if (verdict !== true) return { ok: false, reason: 'payment_unconfirmed' };
  return commitConfirmed(entry);
}

/**
 * What the owner's digest may say about revenue.
 *
 * "collected" is the sum of confirmed entries on record, not a wallet balance
 * and not a claim that funds were received. This module has no spend record and
 * no power to spend, so "spent" is zero and net is collected minus spent.
 */
function summary() {
  const entries = list();
  const collected = entries.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const spent = 0;
  return { collected, spent, net: collected - spent, subscriberCount: entries.length };
}

module.exports = {
  DATA_DIR,
  REGISTRY_FILE,
  failClosedVerifier,
  recordConfirmed,
  recordConfirmedAsync,
  list,
  summary,
};
