'use strict';
/**
 * xmr-watcher.js — watch-only XMR payment detector.
 *
 * Boundary-safe: never spends, never signs, never moves XMR. Only reads the
 * receive address from business-config.js at the moment of each poll and uses
 * a read-only explorer API to detect incoming payments. A payment is credited
 * only when it (a) is observed on-chain, (b) matches a pending subscriber by
 * amount and arrival time, and (c) passes a fresh read-only explorer lookup
 * supplied to subscriber-registry.recordConfirmedAsync(). Unmatched and
 * overpaid payments are recorded for the owner, never credited.
 *
 * INVARIANT: this module holds no private key, no seed phrase, and no signing
 * capability. It is watch-only. The office's ac_no_live invariant is preserved.
 */

const https = require('https');
const path = require('path');
const fs = require('fs');

// ---- config ----
const config = require('./business-config');
const SUBSCRIPTION_AMOUNT_XMR = 0.01; // 0.01 XMR/month as approved via D13
// OPEN GAP: business-config.js records wallet.address but has no subscription
// settings yet. The approved amount stays here until the owner moves it there.

// ---- subscriber registry ----
const registry = require('./subscriber-registry');

// ---- explorer API ----
// Using xmrchain.net public API (no key required).
// See: https://xmrchain.net/api/address/<address>
const EXPLORER_URL = 'https://xmrchain.net/api/address/%s';
// OPEN GAP: a public node/explorer may be unreachable from this host. When the
// lookup fails, this watcher credits nobody and records the failure; the
// owner's manual path (an authorized caller passing a real read-only verifier
// to subscriber-registry.recordConfirmed) keeps working. No proxy, cached flag
// or pasted txid is substituted for an observed payment.

// ---- state persisted locally so a restart does not re-process old txs ----
const STATE_FILE = path.join(
  process.env.AGENCY_STATE_DIR ||
    path.join(__dirname, '..', 'state'),
  'xmr-watcher-state.json'
);

/**
 * Pending subscribers are supplied locally by the owner/authorized caller;
 * this watcher only reads them. Shape:
 *   { "subscribers": [ { "subscriberRef": "...", "plan": "monthly",
 *       "amount": 0.01, "requestedAt": "<ISO timestamp>" } ] }
 * A pending entry without a timestamp cannot be matched and stays uncredited.
 */
const PENDING_FILE = path.join(path.dirname(STATE_FILE), 'pending-subscribers.json');

const MATURITY_BLOCKS = 10;
const AMOUNT_TOLERANCE = 0.001;   // explorer amount fields are decimal XMR
const MATCH_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // paid within a week of signup

function emptyState() {
  return { lastTxids: [], verifiedTxs: {}, payments: {} };
}

function readState() {
  try {
    if (!fs.existsSync(STATE_FILE)) return emptyState();
    const d = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return {
      lastTxids: Array.isArray(d.lastTxids) ? d.lastTxids : [],
      // Kept for old-state reads; new records live in `payments`.
      verifiedTxs: d.verifiedTxs && typeof d.verifiedTxs === 'object' && !Array.isArray(d.verifiedTxs)
        ? d.verifiedTxs
        : {},
      payments: d.payments && typeof d.payments === 'object' && !Array.isArray(d.payments)
        ? d.payments
        : {},
    };
  } catch (e) {
    console.error('[xmr-watcher] state read failed:', e.message);
    return emptyState();
  }
}

function writeState(state) {
  try {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (e) {
    console.error('[xmr-watcher] state write failed:', e.message);
  }
}

function readPendingSubscribers() {
  try {
    if (!fs.existsSync(PENDING_FILE)) return [];
    const d = JSON.parse(fs.readFileSync(PENDING_FILE, 'utf8'));
    const rows = Array.isArray(d) ? d : (d && Array.isArray(d.subscribers) ? d.subscribers : []);
    return rows.filter((p) => p && typeof p === 'object');
  } catch (e) {
    console.error('[xmr-watcher] pending subscriber read failed:', e.message);
    return [];
  }
}

// ---- HTTP helper: fetch address info from explorer (read-only, no key) ----
function explorerGet(address) {
  const url = EXPLORER_URL.replace('%s', address);
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(raw) });
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', (e) => reject(e));
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

/** Normalise an explorer or pending-entry timestamp to epoch milliseconds. */
function toTime(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? (value > 1e12 ? value : value * 1000) : null;
  }
  if (typeof value === 'string' && value.trim()) {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) return numeric > 1e12 ? numeric : numeric * 1000;
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

function txAmount(tx) {
  let amt = tx.amount !== undefined ? tx.amount : tx.value;
  if (typeof amt === 'string' && amt.trim()) amt = Number(amt);
  return typeof amt === 'number' && Number.isFinite(amt) && amt > 0 ? amt : null;
}

/** Match by amount and arrival time only; no timestamp means no match. */
function findPending(pending, amount, arrival, confirmedRefs) {
  if (!arrival || typeof pending.subscriberRef !== 'string' || !pending.subscriberRef.trim()) return null;
  if (confirmedRefs.has(pending.subscriberRef)) return null;
  const expected = Number(pending.amount);
  const requestedAt = toTime(pending.requestedAt || pending.createdAt || pending.date);
  if (!Number.isFinite(expected) || !requestedAt) return null;
  if (Math.abs(expected - amount) > AMOUNT_TOLERANCE) return null;
  if (Math.abs(arrival - requestedAt) > MATCH_WINDOW_MS) return null;
  return pending;
}

/**
 * The verifier injected into the registry: a fresh read-only lookup of the
 * address the registry read from config at call time. It returns true only if
 * the explorer still shows this exact txid paying this exact amount. There is
 * no boolean flag and no caller-supplied "confirmed" marker here.
 */
async function verifyOnChain(txid, address, amount) {
  if (typeof address !== 'string' || !address.trim()) return false;
  let res;
  try {
    res = await explorerGet(address);
  } catch (e) {
    console.error('[xmr-watcher] confirmation lookup failed:', e.message);
    return false;
  }
  if (res.statusCode !== 200 || !res.body || !Array.isArray(res.body.transactions)) return false;
  return res.body.transactions.some((tx) => {
    if (!tx || (tx.txid || tx.id) !== txid) return false;
    const observed = txAmount(tx);
    return observed !== null && Math.abs(observed - Number(amount)) <= AMOUNT_TOLERANCE;
  });
}

// ---- one poll cycle: observe, record, match, then confirm via the registry ----
async function pollCycleAsync() {
  // Read the receive address at runtime, never at module load and never inline.
  const address = config.wallet.address;
  if (typeof address !== 'string' || !address.trim()) {
    throw new Error('wallet.address is not configured');
  }

  let res;
  try {
    res = await explorerGet(address);
  } catch (e) {
    console.error('[xmr-watcher] explorer error:', e.message);
    throw e;
  }
  if (res.statusCode !== 200) throw new Error(`explorer ${res.statusCode}`);

  const txs = res.body && Array.isArray(res.body.transactions) ? res.body.transactions : [];
  if (txs.length === 0) return [];

  // Newest first.
  const sorted = txs.slice().sort((a, b) => (Number(b.height) || 0) - (Number(a.height) || 0));
  const state = readState();
  const known = new Set(state.lastTxids);
  const payments = state.payments || {};
  const pending = readPendingSubscribers();
  const confirmedRefs = new Set(registry.list().map((e) => e.subscriberRef));
  const processed = [];

  for (const tx of sorted) {
    const txid = typeof tx.txid === 'string' ? tx.txid
      : (typeof tx.id === 'string' ? tx.id : null);
    if (!txid) continue;
    // Still track known txids so they are not lost on a state rewrite.
    if (known.has(txid) || payments[txid]) {
      processed.push(txid);
      continue;
    }

    const amount = txAmount(tx);
    if (amount === null) {
      processed.push(txid);
      continue;
    }

    const height = Number(tx.height) || 0;
    const arrival = toTime(tx.timestamp || tx.time || tx.date || tx.t);
    const detectedAt = new Date().toISOString();
    const payment = {
      txid,
      amount,
      height,
      maturityBlocks: MATURITY_BLOCKS,
      matureAtHeight: height + MATURITY_BLOCKS,
      date: arrival ? new Date(arrival).toISOString() : detectedAt,
      detectedAt,
      source: 'xmrchain.net',
      status: 'owner_review',
      reviewReason: null,
    };

    if (amount > SUBSCRIPTION_AMOUNT_XMR + AMOUNT_TOLERANCE) {
      payment.reviewReason = 'overpaid';
      console.log(`[xmr-watcher] ${txid} is overpaid (${amount} XMR) — recorded for owner review, not credited`);
    } else {
      let match = null;
      for (const candidate of pending) {
        match = findPending(candidate, amount, arrival, confirmedRefs);
        if (match) break;
      }
      if (!match) {
        payment.reviewReason = 'unmatched';
        console.log(`[xmr-watcher] ${txid} has no matching pending subscriber — recorded for owner review`);
      } else {
        const entry = {
          subscriberRef: String(match.subscriberRef),
          plan: String(match.plan || 'monthly'),
          amount: Number(match.amount),
          txid,
          evidence: `watch-only on-chain lookup via xmrchain.net; txid=${txid}; amount=${amount}; height=${height}; detectedAt=${detectedAt}`,
        };
        let regResult;
        try {
          regResult = await registry.recordConfirmedAsync(entry, verifyOnChain);
        } catch (e) {
          console.error('[xmr-watcher] registry confirmation failed:', e.message);
          regResult = { ok: false, reason: 'registry_error' };
        }
        if (regResult.ok) {
          payment.status = 'confirmed';
          payment.subscriberRef = entry.subscriberRef;
          confirmedRefs.add(entry.subscriberRef);
          console.log(`[xmr-watcher] confirmed ${entry.subscriberRef} from observed payment ${txid}`);
        } else {
          payment.reviewReason = `registry_${regResult.reason}`;
          console.error(`[xmr-watcher] no credit for ${txid}: ${regResult.reason}`);
        }
      }
    }

    payments[txid] = payment;
    processed.push(txid);
  }

  // Keep only the most recent N txids to avoid unbounded growth.
  const allKnown = [...new Set([...known, ...processed])].slice(-200);
  writeState({ lastTxids: allKnown, verifiedTxs: state.verifiedTxs || {}, payments });
  return processed;
}

function pollCycle(callback) {
  pollCycleAsync().then(
    (txids) => callback(null, txids),
    (err) => callback(err)
  );
}

// ---- start the watcher ----
let timer = null;

/**
 * Start the watcher. Polls the XMR explorer every POLL_INTERVAL_MS. A pending
 * subscriber is credited only after a real on-chain payment is matched and
 * confirmed; everything else is left in state for the owner to inspect.
 *
 * The watcher is watch-only: it never sends, never signs, never moves XMR.
 */
function startWatching(intervalMs = 60 * 1000) {
  if (timer) {
    console.warn('[xmr-watcher] already running — not starting a second instance');
    return;
  }
  console.log(`[xmr-watcher] starting — polling every ${Math.round(intervalMs / 1000)}s`);
  // Run an initial poll synchronously-ish
  pollCycle((err) => {
    if (err) console.error('[xmr-watcher] initial poll failed:', err.message);
  });
  timer = setInterval(() => {
    try {
      pollCycle((err) => {
        if (err) console.error('[xmr-watcher] poll cycle failed:', err.message);
      });
    } catch (e) {
      console.error('[xmr-watcher] unexpected error in poll cycle:', e.message);
    }
  }, intervalMs);
}

// Graceful stop
function stopWatching() {
  if (timer) {
    clearInterval(timer);
    timer = null;
    console.log('[xmr-watcher] stopped');
  }
}

module.exports = {
  startWatching,
  stopWatching,
  pollCycle,
};
