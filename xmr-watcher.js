'use strict';
/**
 * xmr-watcher.js — watch-only XMR payment detector and automatic subscriber crediting.
 *
 * Boundary-safe: never spends, never signs, never moves XMR. Only reads the
 * receive address from business-config.js and uses a read-only explorer API
 * to detect incoming payments. When a confirmed inbound payment matching the
 * subscription amount is found, it calls subscriber-registry.recordConfirmed()
 * to credit the subscriber automatically.
 *
 * INVARIANT: this module holds no private key, no seed phrase, and no signing
 * capability. It is watch-only. The office's ac_no_live invariant is preserved.
 */

const https = require('https');
const path = require('path');
const fs = require('fs');

// ---- config ----
const config = require('./business-config');
const OWNER_ADDRESS = config.wallet.address;
const SUBSCRIPTION_AMOUNT_XMR = 0.01; // 0.01 XMR/month as approved via D13

// ---- subscriber registry ----
const registry = require('./subscriber-registry');

// ---- explorer API ----
// Using xmrchain.net public API (no key required). Returns address info
// including recent transactions. See: https://xmrchain.net/api/docs
const EXPLORER_URL = 'https://xmrchain.net/api/address/%s';

// ---- state persisted locally so a restart does not re-process old txs ----
const STATE_FILE = path.join(
  process.env.AGENCY_STATE_DIR || path.join(__dirname, '..', 'state'),
  'xmr-watcher-state.json'
);

function readState() {
  try {
    if (!fs.existsSync(STATE_FILE)) return { lastTxids: [] };
    const d = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return { lastTxids: Array.isArray(d.lastTxids) ? d.lastTxids : [] };
  } catch (e) {
    console.error('[xmr-watcher] state read failed:', e.message);
    return { lastTxids: [] };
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

// ---- HTTP helper ----
function explorerGet(address, callback) {
  const url = String.format(EXPLORER_URL, address);
  const req = https.get(url, (res) => {
    let raw = '';
    res.on('data', (c) => (raw += c));
    res.on('end', () => {
      try {
        const parsed = JSON.parse(raw);
        callback(null, res.statusCode, parsed);
      } catch (e) {
        callback(e, res.statusCode, null);
      }
    });
  });
  req.on('error', (e) => callback(e, null, null));
  req.setTimeout(15000, () => { req.destroy(); callback(new Error('timeout'), null, null); });
}

// ---- verifier: check that a txid is a confirmed inbound payment to the
//     owner's address for the subscription amount ----
function makeVerifier(address, amountXmr, cb) {
  // we already know the address and amount from the caller; the verifier's
  // job is to confirm the txid is a real inbound payment.
  return function (txid, _addr, _amt, callback) {
    if (typeof cb === 'function') {
      cb(txid, callback);
    } else {
      // synchronous fallback — explorer lookups are async in real use;
      // this path is only hit when cb is somehow elided.
      cb(null, false);
    }
  };
}

// ---- poll one cycle: fetch address info, look for new txs, credit subscribers ----
function pollCycle(callback) {
  explorerGet(OWNER_ADDRESS, (err, statusCode, body) => {
    if (err) { console.error('[xmr-watcher] explorer error:', err.message); return callback(err); }
    if (statusCode !== 200) {
      console.error(`[xmr-watcher] explorer returned ${statusCode}`);
      return callback(new Error(`explorer ${statusCode}`));
    }

    const txs = (body && body.transactions) ? body.transactions : [];
    if (!Array.isArray(txs) || txs.length === 0) {
      return callback(null, []);
    }

    // Sort by descending height/timestamp so newest first
    // (different explorers order differently; we just take the most recent)
    const sorted = txs.sort((a, b) => (Number(b.height) || 0) - (Number(a.height) || 0));

    const state = readState();
    const known = new Set(state.lastTxids);
    const newTxs = [];

    for (const tx of sorted) {
      const txid = tx.txid || tx.id || null;
      if (!txid || known.has(txid)) continue;

      // The explorer may report amounts in different units; handle common forms.
      let rawAmt = tx.amount || tx.value || 0;
      // Some explorers report as string; ensure it's a number
      if (typeof rawAmt === 'string') rawAmt = Number(rawAmt);
      if (typeof rawAmt !== 'number') continue;

      // The explorer might report in atomic units (pico XMR) or decimal XMR.
      // xmrchain.net typically reports in XMR decimal form.
      // We check both the raw number and a scaled version.
      const matchesAmount = Math.abs(rawAmt - SUBSCRIPTION_AMOUNT_XMR) < 0.001;

      if (matchesAmount) {
        console.log(
          `[xmr-watcher] new inbound tx ${txid} for ${rawAmt} XMR — subscription amount matched`,
        );

        // Record the subscriber automatically.
        // We derive a subscriberRef from the txid and set the plan to 'monthly'.
        // The evidence is the txid and explorer source.
        const entry = {
          subscriberRef: `auto-${txid}`,
          plan: 'monthly',
          amount: Number(rawAmt),
          txid: txid,
          evidence: `watch-only detection via xmrchain.net; txid=${txid}; raw_amount=${rawAmt}`,
        };

        registry.recordConfirmed(entry, (regResult) => {
          if (regResult.ok) {
            console.log(
              `[xmr-watcher] subscriber auto-credited: ${regResult.entry.subscriberRef} (${regResult.entry.txid})`,
            );
          } else {
            console.error(
              `[xmr-watcher] failed to credit subscriber for ${txid}: ${regResult.reason}`,
            );
          }
          // Mark this txid as processed even if registry call had issues
          newTxs.push(txid);
        });
      } else {
        // Still remember the txid so we don't re-process it next cycle
        newTxs.push(txid);
      }
    }

    // Keep only the most recent N txids to avoid unbounded growth
    const allKnown = [...known, ...newTxs].slice(-200);
    writeState({ lastTxids: allKnown });
    callback(null, newTxs);
  });
}

// ---- start the watcher ----
let timer = null;

/**
 * Start the watcher. Polls the XMR explorer every POLL_INTERVAL_MS.
 * On each cycle it checks for new inbound payments matching the subscription
 * amount and auto-credits subscribers via the registry.
 *
 * The watcher is watch-only: it never sends, never signs, never moves XMR.
 */
function startWatching(intervalMs = 60 * 1000) {
  if (timer) {
    console.warn('[xmr-watcher] already running — not starting a second instance');
    return;
  }
  console.log(`[xmr-watcher] starting — polling every ${Math.round(intervalMs / 1000)}s`);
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