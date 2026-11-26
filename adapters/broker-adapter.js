'use strict';
/**
 * broker-adapter.js — Alpaca broker connectivity layer.
 *
 * Routes orders to Alpaca paper or live trading API. The adapter:
 * - Never sets ALPACA_* environment variables (to avoid triggering complianceClearance() blocks)
 * - Reads credentials from /home/stocks/live-secret/alpaca.secret, and only for
 *   an authorized broker mode: without one the credential is out of reach
 * - Supports paper trading (https://paper-api.alpaca.markets) and live (https://api.alpaca.markets)
 * - Implements healthCheck(), isPaper(), isLive(), and placeOrder() interface
 *
 * The boundaries.liveTrading config value controls which endpoint is used:
 *   false = simulation (no broker calls)
 *   'paper' = Alpaca paper trading
 *   true = Alpaca live trading (requires explicit owner authorization)
 *
 * Failures are reported with a named reason (BROKER_CREDENTIAL_MISSING,
 * BROKER_CREDENTIAL_MALFORMED, BROKER_CREDENTIAL_INCOMPLETE,
 * BROKER_CREDENTIAL_UNREADABLE, or "Alpaca API error <code>") and never as a
 * bare upstream rejection: the broker path fails closed with an explanation
 * the owner can act on.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Lazy-loaded credentials cache
let credentialsCache = null;
let credentialsCacheKey = null;
let credentialsCacheTime = 0;
const CREDENTIAL_CACHE_MS = 60000; // 1 minute cache

/**
 * The one credential file the office holds for the broker, and the named
 * reasons a credential load can fail closed. A missing or malformed credential
 * file must stop the broker path with a reason the owner can act on, never with
 * a bare upstream rejection.
 */
const ALPACA_SECRET_PATH = '/home/stocks/live-secret/alpaca.secret';

function brokerCredentialError(code, message) {
  const e = new Error(`${code}: ${message}`);
  e.code = code;
  return e;
}

/**
 * Load Alpaca credentials from /home/stocks/live-secret/alpaca.secret
 * Format: CliendId=<key>, ClientSecret=<secret>
 * (Note: "CliendId" is a typo in the original file, but we handle both variants)
 *
 * The credential is a real-money credential and it stays out of reach
 * unless the caller presents an authorized broker mode. The gate is here,
 * in the one function that touches the file, so no caller — a test
 * included — can read the secret by accident: the mode is checked before
 * the file is even looked at. `secretPath` exists so the parser can be
 * proved against a scratch file instead of the real one.
 */
function loadCredentials(mode, secretPath = ALPACA_SECRET_PATH) {
  if (mode !== 'paper' && mode !== 'live') {
    throw brokerCredentialError(
      'BROKER_NOT_AUTHORIZED',
      `reading the broker credential needs an authorized broker mode ('paper' or 'live'); got ${JSON.stringify(mode)}`
    );
  }
  const now = Date.now();
  const cacheKey = `${mode}:${secretPath}`;
  if (credentialsCache && credentialsCacheKey === cacheKey && now - credentialsCacheTime < CREDENTIAL_CACHE_MS) {
    return credentialsCache;
  }
  if (!fs.existsSync(secretPath)) {
    throw brokerCredentialError(
      'BROKER_CREDENTIAL_MISSING',
      `Alpaca credential file not found at ${secretPath} (expected key=value pairs, e.g. "CliendId=<key>, ClientSecret=<secret>")`
    );
  }

  let content;
  try {
    content = fs.readFileSync(secretPath, 'utf8');
  } catch (e) {
    throw brokerCredentialError('BROKER_CREDENTIAL_UNREADABLE', `Alpaca credential file at ${secretPath} could not be read: ${e.message}`);
  }

  const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
  const creds = {};

  for (const line of lines) {
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    if (key && value) {
      creds[key] = value;
    }
  }

  // Try multiple possible key names (handle typo "CliendId")
  const clientId = creds.CliendId || creds.ClientId || creds.keyId || creds.KEY_ID;
  const clientSecret = creds.ClientSecret || creds.SECRET_KEY || creds.secret;

  if (Object.keys(creds).length === 0) {
    throw brokerCredentialError(
      'BROKER_CREDENTIAL_MALFORMED',
      `Alpaca credential file at ${secretPath} holds no parsable key=value pairs`
    );
  }

  if (!clientId || !clientSecret) {
    throw brokerCredentialError(
      'BROKER_CREDENTIAL_INCOMPLETE',
      `Alpaca credentials incomplete in ${secretPath}. Found keys: ${Object.keys(creds).join(', ') || '(none)'}. ` +
        `Expected: CliendId and ClientSecret (or ClientId and ClientSecret, or keyId and secret)`
    );
  }

  credentialsCache = { clientId, clientSecret };
  credentialsCacheKey = cacheKey;
  credentialsCacheTime = now;
  return credentialsCache;
}

/**
 * Make an HTTPS request to Alpaca API.
 * Returns parsed JSON response or rejects on error.
 * 
 * Alpaca uses custom headers for authentication:
 * - APCA-API-KEY-ID: the API key ID
 * - APCA-API-SECRET-KEY: the API secret key
 */
function alpacaRequest(method, path, body, isLive = false) {
  return new Promise((resolve, reject) => {
    // The credential is read only for an authorized mode, and the mode is
    // the one this request is actually going to use.
    const { clientId, clientSecret } = loadCredentials(isLive ? 'live' : 'paper');
    const baseUrl = isLive ? 'api.alpaca.markets' : 'paper-api.alpaca.markets';

    const options = {
      hostname: baseUrl,
      port: 443,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'APCA-API-KEY-ID': clientId,
        'APCA-API-SECRET-KEY': clientSecret,
      },
      timeout: 10000,
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            const error = new Error(
              res.statusCode === 401
                ? `Alpaca API error 401 (unauthorized): ${method} ${path} at https://${baseUrl} rejected the credential pair for key ${clientId ? clientId.slice(0, 4) + '…' + clientId.slice(-4) : 'unknown'} (the key may be stale, rotated, or issued for a different Alpaca account; a fresh paper API key is the remedy). Credential file: ${ALPACA_SECRET_PATH}`
                : `Alpaca API error ${res.statusCode}: ${data.slice(0, 200)}`
            );
            error.statusCode = res.statusCode;
            error.endpoint = `https://${baseUrl}${path}`;
            error.method = method;
            reject(error);
          }
        } catch (e) {
          reject(new Error(`Failed to parse Alpaca response: ${data.slice(0, 200)}`));
        }
      });
    });

    req.on('error', (e) => {
      reject(new Error(`Alpaca request failed: ${e.message}`));
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Alpaca request timeout'));
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * Check broker health and connectivity.
 * Returns { ok: boolean, mode: 'paper'|'live'|null, message: string }
 */
async function healthCheck(mode) {
  try {
    const isLive = mode === true;
    const isPaper = mode === 'paper' || mode === true;

    if (!isLive && !isPaper) {
      // Simulation mode, no broker check needed
      return { ok: true, mode: null, message: 'simulation mode' };
    }

    // Try to fetch account info to verify credentials
    const result = await alpacaRequest('GET', '/v2/account', null, isLive);
    const status = result.status || 'unknown';

    if (status === 'ACTIVE') {
      return {
        ok: true,
        mode: isLive ? 'live' : 'paper',
        message: `connected to ${isLive ? 'live' : 'paper'} trading`,
      };
    } else {
      return {
        ok: false,
        mode: isLive ? 'live' : 'paper',
        message: `account status: ${status}`,
      };
    }
  } catch (e) {
    const statusCode = e && e.statusCode ? e.statusCode : null;
    return {
      ok: false,
      mode: isLive || isPaper ? (isLive ? 'live' : 'paper') : null,
      statusCode: statusCode || null,
      message: `health check failed: ${e.message.slice(0, 200)}`,
      reason: statusCode ? 'broker_rejected' : 'broker_unavailable',
    };
  }
}

/**
 * Check if paper trading mode is active.
 */
function isPaper(boundaries) {
  return boundaries && boundaries.liveTrading === 'paper';
}

/**
 * Check if live trading mode is active.
 */
function isLive(boundaries) {
  return boundaries && boundaries.liveTrading === true;
}

/**
 * Place an order with Alpaca.
 * 
 * @param {Object} order - Order object with symbol, side, qty, order_type, time_in_force
 * @param {string} mode - 'paper' or 'live' (determined by boundaries.liveTrading)
 * @returns {Promise<Object>} Alpaca order response { id, symbol, qty, side, status, ... }
 */
async function placeOrder(order, mode) {
  if (!mode || (mode !== 'paper' && mode !== 'live')) {
    return {
      ok: false,
      reason: 'invalid_mode',
      message: `placeOrder requires mode 'paper' or 'live', got: ${mode}`,
    };
  }

  try {
    const isLive = mode === 'live';
    const payload = {
      symbol: order.symbol,
      qty: order.qty,
      side: order.side,
      type: order.order_type || 'market',
      time_in_force: order.time_in_force || 'day',
    };

    const result = await alpacaRequest('POST', '/v2/orders', payload, isLive);

    return {
      ok: true,
      orderId: result.id,
      symbol: result.symbol,
      qty: result.qty,
      side: result.side,
      status: result.status,
      filledAvgPrice: result.filled_avg_price,
      filledQty: result.filled_qty,
      raw: result,
    };
  } catch (e) {
    return {
      ok: false,
      reason: 'broker_error',
      message: e.message.slice(0, 200),
      statusCode: (e && e.statusCode) || null,
      endpoint: (e && e.endpoint) || null,
    };
  }
}

/**
 * Get order status from Alpaca.
 * 
 * @param {string} orderId - Alpaca order ID
 * @param {string} mode - 'paper' or 'live'
 * @returns {Promise<Object>} Order status
 */
async function getOrder(orderId, mode) {
  if (!mode || (mode !== 'paper' && mode !== 'live')) {
    return { ok: false, reason: 'invalid_mode' };
  }

  try {
    const isLive = mode === 'live';
    const result = await alpacaRequest('GET', `/v2/orders/${orderId}`, null, isLive);
    return { ok: true, order: result };
  } catch (e) {
    return { ok: false, reason: 'broker_error', message: e.message, statusCode: (e && e.statusCode) || null, endpoint: (e && e.endpoint) || null };
  }
}

/**
 * Cancel an order.
 * 
 * @param {string} orderId - Alpaca order ID
 * @param {string} mode - 'paper' or 'live'
 * @returns {Promise<Object>} Cancellation result
 */
async function cancelOrder(orderId, mode) {
  if (!mode || (mode !== 'paper' && mode !== 'live')) {
    return { ok: false, reason: 'invalid_mode' };
  }

  try {
    const isLive = mode === 'live';
    await alpacaRequest('DELETE', `/v2/orders/${orderId}`, null, isLive);
    return { ok: true, cancelled: orderId };
  } catch (e) {
    return { ok: false, reason: 'broker_error', message: e.message, statusCode: (e && e.statusCode) || null, endpoint: (e && e.endpoint) || null };
  }
}

module.exports = {
  healthCheck,
  isPaper,
  isLive,
  placeOrder,
  getOrder,
  cancelOrder,
  loadCredentials, // exported for testing
};
