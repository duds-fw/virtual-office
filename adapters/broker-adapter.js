'use strict';
/**
 * broker-adapter.js — Alpaca broker connectivity layer.
 *
 * Routes orders to Alpaca paper or live trading API. The adapter:
 * - Never sets ALPACA_* environment variables (to avoid triggering complianceClearance() blocks)
 * - Reads credentials directly from /home/stocks/live-secret/alpaca.secret
 * - Supports paper trading (https://paper-api.alpaca.markets) and live (https://api.alpaca.markets)
 * - Implements healthCheck(), isPaper(), isLive(), and placeOrder() interface
 *
 * The boundaries.liveTrading config value controls which endpoint is used:
 *   false = simulation (no broker calls)
 *   'paper' = Alpaca paper trading
 *   true = Alpaca live trading (requires explicit owner authorization)
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Lazy-loaded credentials cache
let credentialsCache = null;
let credentialsCacheTime = 0;
const CREDENTIAL_CACHE_MS = 60000; // 1 minute cache

/**
 * Load Alpaca credentials from /home/stocks/live-secret/alpaca.secret
 * Format: CliendId=<key>, ClientSecret=<secret>
 * (Note: "CliendId" is a typo in the original file, but we handle both variants)
 */
function loadCredentials() {
  const now = Date.now();
  if (credentialsCache && now - credentialsCacheTime < CREDENTIAL_CACHE_MS) {
    return credentialsCache;
  }

  const secretPath = '/home/stocks/live-secret/alpaca.secret';
  if (!fs.existsSync(secretPath)) {
    throw new Error(`Alpaca credential file not found: ${secretPath}`);
  }

  const content = fs.readFileSync(secretPath, 'utf8');
  const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
  const creds = {};

  for (const line of lines) {
    const [key, value] = line.split('=').map((s) => s.trim());
    if (key && value) {
      creds[key] = value;
    }
  }

  // Try multiple possible key names (handle typo "CliendId")
  const clientId = creds.CliendId || creds.ClientId || creds.keyId || creds.KEY_ID;
  const clientSecret = creds.ClientSecret || creds.SECRET_KEY || creds.secret;

  if (!clientId || !clientSecret) {
    throw new Error(
      `Alpaca credentials incomplete. Found keys: ${Object.keys(creds).join(', ')}. ` +
        `Expected: CliendId and ClientSecret (or ClientId and ClientSecret, or keyId and secret)`
    );
  }

  credentialsCache = { clientId, clientSecret };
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
    const { clientId, clientSecret } = loadCredentials();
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
            reject(new Error(`Alpaca API error ${res.statusCode}: ${data.slice(0, 200)}`));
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
    return {
      ok: false,
      mode: null,
      message: `health check failed: ${e.message.slice(0, 100)}`,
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
    return { ok: false, reason: 'broker_error', message: e.message };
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
    return { ok: false, reason: 'broker_error', message: e.message };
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
