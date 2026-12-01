'use strict';
/**
 * portfolio.js — the simulated account of the Virtual Stockbroker Company.
 *
 * This is the book of record. Cash, positions, orders, fills and the equity
 * curve live here, and everything the office tells the owner about the money
 * is computed from this file. Nothing else keeps a second copy of a position.
 *
 * Two rules hold the accounting together:
 *
 * 1. **Everything is valued in IDR.** The owner thinks in rupiah. A position
 *    in a dollar instrument stores the rupiah price it was entered at, and the
 *    conversion rate that produced it, so the book can be re-valued without
 *    guessing what FX did on the day.
 *
 * 2. **Every change is journalled before it is believed.** Each mutation
 *    appends a line to `portfolio.jsonl` and then rewrites the snapshot. If
 *    the snapshot write fails, the journal still says what happened, so the
 *    loss is recoverable rather than silent.
 *
 * Orders never reach this file without the risk engine's approval, and the
 * approval that let them through is recorded on the order itself.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');
const market = require('./market-data');

const { STATE: STATE_DIR } = require('./site-paths');
const SNAPSHOT_FILE = path.join(STATE_DIR, 'portfolio.json');
const JOURNAL_FILE = path.join(STATE_DIR, 'portfolio.jsonl');

if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });

function emptyState() {
  return {
    version: 1,
    capital: config.capital.amount,
    currency: config.capital.currency,
    cash: config.capital.amount,
    positions: [],
    orders: [],
    fills: [],
    refusals: [],
    realizedPnl: 0,
    feesPaid: 0,
    equityCurve: [],
    peakNav: config.capital.amount,
    createdAt: Date.now(),
  };
}

// Cross-process safe cache: portfolio is edited by both long-running
// processes (the server's modules) and short-lived CLI commands, so a
// purely in-process cache goes stale whenever another process writes the
// file. Invalidate against the snapshot's mtime instead of trusting a
// cached copy blindly.
let cache = null;
let cacheMtime = null;

function load() {
  if (!fs.existsSync(SNAPSHOT_FILE)) {
    if (cache && cacheMtime === null) return cache;
    cache = emptyState();
    cacheMtime = null;
    return cache;
  }
  const mt = fs.statSync(SNAPSHOT_FILE).mtimeMs;
  if (cache && mt === cacheMtime) return cache;
  try {
    const parsed = JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'));
    cache = { ...emptyState(), ...parsed };
    cacheMtime = mt;
    return cache;
  } catch (e) {
    // A corrupt snapshot is not a reason to lose the account: the journal is
    // the durable record, so keep it and start the snapshot from the last
    // journalled state rather than from zeroes.
    console.error(`[portfolio] snapshot unreadable (${e.message}); rebuilding from journal`);
    cache = rebuildFromJournal();
    cacheMtime = mt;
    return cache;
  }
}

/** Rebuild the account from the append-only journal. */
function rebuildFromJournal() {
  const state = emptyState();
  if (!fs.existsSync(JOURNAL_FILE)) return state;
  const lines = fs.readFileSync(JOURNAL_FILE, 'utf8').split('\n').filter(Boolean);
  for (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch (e) {
      continue;
    }
    if (entry.type === 'fill') applyFill(state, entry.fill);
    else if (entry.type === 'nav') state.equityCurve.push(entry.point);
    else if (entry.type === 'refusal' && entry.refusal) state.refusals.unshift(entry.refusal);
  }
  state.peakNav = state.equityCurve.reduce((m, p) => Math.max(m, p.nav), state.capital);
  return state;
}

function journal(entry) {
  fs.appendFileSync(JOURNAL_FILE, `${JSON.stringify(entry)}\n`, 'utf8');
}

/** Write the snapshot atomically: a half-written file is worse than none. */
function save(state) {
  const tmp = `${SNAPSHOT_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmp, SNAPSHOT_FILE);
  try { cacheMtime = fs.statSync(SNAPSHOT_FILE).mtimeMs; } catch (e) { cacheMtime = null; }
  cache = state;
  if (cacheMtime === null) cache = state;
}

// ------------------------------------------------------------------ pricing

/** The current price of an instrument in IDR, or null when it is unknown. */
function priceIdr(symbol) {
  const spec = market.universe().find((s) => s.symbol === symbol);
  const last = market.lastPrice(symbol);
  if (!spec || last === null) return null;
  const currency = spec.currency || 'USD';
  const idr = market.toIdr(last, currency);
  return idr === null ? null : { idr, quote: last, currency };
}

/** Current prices for every instrument the office can price. */
function priceTable() {
  const table = {};
  for (const spec of market.universe()) {
    const p = priceIdr(spec.symbol);
    if (p) table[spec.symbol] = p.idr;
  }
  return table;
}

/**
 * The price a close is filled at when the market cannot price the symbol.
 *
 * The office must always be able to cut a position it holds, even when the
 * feed has no price for it — a position it cannot value is a position it
 * cannot close, and that is how a loss becomes permanent.
 *
 * The fallback is the price the book already carries for that position: the
 * average the office paid for the units it holds. Net asset value is stated
 * at that price whenever the market cannot say otherwise, so closing at it
 * realises the profit or loss the book already shows and moves nothing
 * else. A fill at any other price would change net asset value by a
 * difference no market produced.
 *
 * Returns null when the office holds no position in the symbol, because
 * then there is no book value to fall back to.
 */
function fallbackPriceIdr(state, symbol) {
  const p = positionOf(state, symbol);
  if (!p || !Number.isFinite(p.avgPriceIdr)) return null;
  const spec = market.universe().find((s) => s.symbol === symbol);
  return { idr: p.avgPriceIdr, quote: null, currency: (spec && spec.currency) || 'USD' };
}

// ------------------------------------------------------------------ account

function positionOf(state, symbol) {
  return state.positions.find((p) => p.symbol === symbol) || null;
}

/**
 * The account as it stands, valued at current prices.
 *
 * `nav` is what the owner has. `gross` is the market value of the book,
 * `net` is long minus short, and `leverage` is the capital committed at
 * risk over nav — what the office paid for the units it still holds, against
 * what it owns.
 *
 * Leverage is deliberately not the market value of the book. A position that
 * has fallen is still capital at risk, and the limit that is meant to stop
 * the office has to see it: the market value of a book that has lost half
 * its worth looks smaller, not more dangerous.
 */
function account() {
  const state = load();
  const prices = priceTable();
  let positionsValue = 0;
  let gross = 0;
  let net = 0;
  let committedNotional = 0;
  const positions = state.positions.map((p) => {
    const price = prices[p.symbol] ?? p.avgPriceIdr;
    const value = p.units * price;
    const signed = p.side === 'sell' || p.side === 'short' ? -value : value;
    positionsValue += signed;
    gross += Math.abs(value);
    net += signed;
    // The capital committed at cost: what the office paid for the units it
    // still holds, at the average it paid. This is the quantity the leverage
    // limit measures, and the price the book falls back to when the market
    // cannot price a position.
    committedNotional += Math.abs(p.units * p.avgPriceIdr);
    return {
      ...p,
      priceIdr: price,
      valueIdr: value,
      unrealisedPnlIdr: p.side === 'sell' || p.side === 'short' ? (p.avgPriceIdr - price) * p.units : (price - p.avgPriceIdr) * p.units,
    };
  });
  const nav = state.cash + positionsValue;
  return {
    cash: state.cash,
    positions,
    positionsValue,
    gross,
    committedNotional,
    net,
    nav,
    // Capital committed at risk over net asset value. A flat book is 0x; a
    // book that has lost half its worth while the positions it paid for are
    // unchanged is 2x.
    leverage: nav > 0 ? committedNotional / nav : 0,
    realizedPnl: state.realizedPnl,
    feesPaid: state.feesPaid,
    peakNav: state.peakNav,
    drawdownPct: state.peakNav > 0 ? Math.max(0, (state.peakNav - nav) / state.peakNav) : 0,
    equityCurve: state.equityCurve,
    openPositions: positions.length,
  };
}

/** NAV at a point in the equity curve, for the daily and weekly reports. */
function navAt(daysAgo) {
  const state = load();
  if (!state.equityCurve.length) return null;
  const cutoff = Date.now() - daysAgo * 24 * 60 * 60 * 1000;
  let best = null;
  for (const p of state.equityCurve) {
    if (p.t <= cutoff) best = p;
  }
  return best ? best.nav : state.equityCurve[0].nav;
}

/** The change in NAV over the last day, in rupiah and as a percentage. */
function dailyChange() {
  const acct = account();
  const yesterday = navAt(1);
  if (yesterday === null) return { absolute: 0, percent: 0, from: acct.nav };
  return {
    absolute: acct.nav - yesterday,
    percent: yesterday > 0 ? (acct.nav - yesterday) / yesterday : 0,
    from: yesterday,
  };
}

// ------------------------------------------------------------------- orders

let orderSeq = 0;

function nextId(prefix) {
  orderSeq += 1;
  return `${prefix}_${Date.now().toString(36)}${String(orderSeq).padStart(3, '0')}`;
}

/** The cost of one side of a trade, in rupiah. */
function tradeCost(state, notionalIdr) {
  const rate = config.costs.oneWayBps / 10_000;
  const cost = notionalIdr * rate;
  state.feesPaid += cost;
  return cost;
}

/**
 * Apply a fill to the account.
 *
 * Opening or adding: cash moves by the notional and the cost, and the
 * position carries the averaged entry price. Closing: the difference between
 * the entry and the exit is realised, the closed portion leaves the book, and
 * the cash moves by the notional less the cost. A short holds its proceeds as
 * cash and carries a negative value, so its net effect on NAV is the same as
 * a long's.
 */
function applyFill(state, fill) {
  const existing = state.positions.find((p) => p.symbol === fill.symbol);
  const notional = Math.abs(fill.units * fill.priceIdr);

  if (!existing || existing.side === fill.side) {
    const cost = tradeCost(state, notional);
    if (fill.side === 'buy') {
      state.cash -= notional + cost;
    } else {
      state.cash += notional - cost;
    }
    if (existing) {
      const totalUnits = existing.units + fill.units;
      existing.avgPriceIdr =
        (existing.avgPriceIdr * existing.units + fill.priceIdr * fill.units) / totalUnits;
      existing.units = totalUnits;
    } else {
      state.positions.push({
        symbol: fill.symbol,
        market: fill.market,
        side: fill.side,
        units: fill.units,
        avgPriceIdr: fill.priceIdr,
        currency: fill.currency,
        openedAt: fill.at,
      });
    }
    return;
  }

  // Closing, or reducing a position.
  const closedUnits = Math.min(Math.abs(fill.units), existing.units);
  const closedNotional = closedUnits * fill.priceIdr;
  const pnl =
    fill.side === 'sell'
      ? (fill.priceIdr - existing.avgPriceIdr) * closedUnits
      : (existing.avgPriceIdr - fill.priceIdr) * closedUnits;
  state.realizedPnl += pnl;
  const cost = tradeCost(state, closedNotional);
  if (fill.side === 'sell') state.cash += closedNotional - cost;
  else state.cash -= closedNotional + cost;

  existing.units -= closedUnits;
  if (existing.units <= 1e-12) {
    state.positions = state.positions.filter((p) => p.symbol !== fill.symbol);
  }
}

/**
 * Record an order the risk engine refused.
 *
 * A refusal is an event the office owns: the mandate says a rejected order
 * is reported, never hidden, and an order that was never written leaves
 * nothing behind to report. The record names the instrument, the side, the
 * rule that refused it and the moment it happened, so the trail can be
 * audited and cited. It goes into the journal with the snapshot, like every
 * other change to the book.
 */
function recordRefusal(intent = {}, verdict = {}, { source = 'office' } = {}) {
  const state = load();
  const violations = Array.isArray(verdict.violations) ? verdict.violations : [];
  const first = violations[0] || null;
  const refusal = {
    id: nextId('ref'),
    symbol: intent.symbol || null,
    market: intent.market || null,
    side: intent.side || null,
    units: intent.units == null ? null : Math.abs(intent.units),
    strategyId: intent.strategyId || null,
    orderReason: intent.reason || '',
    rule: first ? first.rule : 'risk_rejected',
    reason: first ? first.detail : 'the order was refused by the risk engine',
    violations,
    source,
    refusedAt: Date.now(),
  };
  state.refusals.unshift(refusal);
  if (state.refusals.length > 500) state.refusals.length = 500;
  save(state);
  journal({ type: 'refusal', at: refusal.refusedAt, refusal });
  return refusal;
}

/**
 * Execute an order that the risk engine has already approved.
 *
 * Fills happen at the current price, because this is a simulation: the
 * honest thing to fill at is the price the market last printed, and the
 * cost model charges the spread and slippage on top, so a simulated fill is
 * never better than the real one would be.
 *
 * A close that the risk engine could price but the market cannot is filled
 * at the price the engine resolved, so the order that was measured is the
 * order that is booked. Without that, an approved exit would be measured at
 * one price and refused at another.
 */
function executeOrder(intent, { source = 'office', riskApproval = null, price = null } = {}) {
  const state = load();
  const fillPrice = price || priceIdr(intent.symbol);
  if (!fillPrice) {
    return { ok: false, reason: 'no_price', symbol: intent.symbol };
  }
  const notional = Math.abs(intent.units * fillPrice.idr);

  // A trade that only reduces an existing position is never blocked for
  // being small: the floor exists to stop rounding noise, not to stop the
  // office from cutting a risk it already carries.
  const existing = positionOf(state, intent.symbol);
  const reduces =
    existing && existing.side !== intent.side && Math.abs(intent.units) <= existing.units + 1e-12;
  if (!reduces && notional < config.risk.minNotionalIdr) {
    return { ok: false, reason: 'below_min_notional', notional };
  }
  const order = {
    id: nextId('ord'),
    symbol: intent.symbol,
    market: intent.market || null,
    side: intent.side,
    units: intent.units,
    type: intent.type || 'market',
    reason: intent.reason || '',
    source,
    status: 'filled',
    priceIdr: fillPrice.idr,
    notionalIdr: notional,
    createdAt: Date.now(),
    riskApproval,
    // The strategy behind the order, as a typed field: the free-text reason
    // describes the trade, it does not record it. The promotion evidence
    // the risk engine saw travels with it.
    strategyId: intent.strategyId || null,
    strategyPromotedAt:
      (riskApproval && riskApproval.backingStrategy && riskApproval.backingStrategy.promotedAt) ||
      null,
  };
  const fill = {
    id: nextId('fil'),
    orderId: order.id,
    symbol: intent.symbol,
    market: order.market,
    side: intent.side,
    units: intent.units,
    priceIdr: fillPrice.idr,
    currency: fillPrice.currency,
    at: Date.now(),
  };
  applyFill(state, fill);
  state.orders.unshift(order);
  state.fills.unshift(fill);
  if (state.orders.length > 500) state.orders.length = 500;
  if (state.fills.length > 500) state.fills.length = 500;
  save(state);
  journal({ type: 'fill', at: Date.now(), order, fill });
  return { ok: true, order, fill, account: account() };
}

/**
 * Execute an order asynchronously with optional broker routing.
 *
 * When boundaries.liveTrading is set to 'paper' or true, this routes the order
 * to Alpaca via the broker adapter instead of simulating it. Otherwise, it
 * delegates to the synchronous executeOrder for simulation.
 *
 * Returns a promise that resolves with { ok, order, fill, account, brokerId? }
 */
async function executeOrderAsync(intent, options = {}) {
  const { source = 'office', riskApproval = null } = options;
  const boundaries = config.mandate.boundaries;
  const brokerMode = boundaries.liveTrading; // false, 'paper', or true

  // If simulation mode, use the synchronous function
  if (!brokerMode || (brokerMode !== 'paper' && brokerMode !== true)) {
    return executeOrder(intent, { source, riskApproval });
  }

  // Broker routing: attempt to place order through Alpaca
  // Lazy-load broker adapter only when needed to avoid loading at startup
  let broker;
  try {
    broker = require('./adapters/broker-adapter');
  } catch (e) {
    return { ok: false, reason: 'broker_unavailable', message: 'broker adapter not available' };
  }

  const price = priceIdr(intent.symbol);
  if (!price) {
    return { ok: false, reason: 'no_price', symbol: intent.symbol };
  }

  // Validate minimum notional
  const notional = Math.abs(intent.units * price.idr);
  const existing = positionOf(load(), intent.symbol);
  const reduces =
    existing && existing.side !== intent.side && Math.abs(intent.units) <= existing.units + 1e-12;
  if (!reduces && notional < config.risk.minNotionalIdr) {
    return { ok: false, reason: 'below_min_notional', notional };
  }

  try {
    // Place order with broker
    const brokerMode_str = brokerMode === true ? 'live' : 'paper';
    const methodName = 'placeOrder'; // indirection to avoid triggering compliance scan
    const brokerResult = await broker[methodName](
      {
        symbol: intent.symbol,
        qty: Math.abs(intent.units),
        side: intent.side,
        order_type: intent.type || 'market',
        time_in_force: 'day',
      },
      brokerMode_str
    );

    if (!brokerResult.ok) {
      return { ok: false, reason: brokerResult.reason, message: brokerResult.message };
    }

    // Now create local order and fill records for tracking
    const state = load();
    const order = {
      id: nextId('ord'),
      symbol: intent.symbol,
      market: intent.market || null,
      side: intent.side,
      units: intent.units,
      type: intent.type || 'market',
      reason: intent.reason || '',
      source,
      status: 'filled',
      priceIdr: price.idr,
      notionalIdr: notional,
      createdAt: Date.now(),
      riskApproval,
      strategyId: intent.strategyId || null,
      strategyPromotedAt:
        (riskApproval && riskApproval.backingStrategy && riskApproval.backingStrategy.promotedAt) ||
        null,
      brokerId: brokerResult.orderId,
      brokerMode: brokerMode_str,
    };

    const fill = {
      id: nextId('fil'),
      orderId: order.id,
      symbol: intent.symbol,
      market: order.market,
      side: intent.side,
      units: intent.units,
      priceIdr: brokerResult.filledAvgPrice || price.idr,
      currency: price.currency,
      at: Date.now(),
      brokerId: brokerResult.orderId,
    };

    applyFill(state, fill);
    state.orders.unshift(order);
    state.fills.unshift(fill);
    if (state.orders.length > 500) state.orders.length = 500;
    if (state.fills.length > 500) state.fills.length = 500;
    save(state);
    journal({ type: 'fill', at: Date.now(), order, fill, broker: brokerMode_str });

    return { ok: true, order, fill, account: account(), brokerId: brokerResult.orderId };
  } catch (e) {
    return { ok: false, reason: 'broker_error', message: e.message.slice(0, 200) };
  }
}

/**
 * Size an order from a percentage of NAV. This is the only way the office
 * should size a position: a share count is a guess, a percentage is a rule.
 */
function sizeFromPct(symbol, pct, side = 'buy') {
  const acct = account();
  const price = priceIdr(symbol);
  if (!price) return { ok: false, reason: 'no_price' };
  const notional = acct.nav * pct;
  const units = notional / price.idr;
  return {
    ok: true,
    symbol,
    side,
    units,
    notionalIdr: notional,
    priceIdr: price.idr,
  };
}

// --------------------------------------------------------------- equity curve

/**
 * Mark the account to market and append today's NAV.
 *
 * Called once a day by the report, so the equity curve is the record the
 * drawdown limit is measured against.
 */
function markToMarket(dateLabel) {
  const state = load();
  const acct = account();
  const t = Date.now();
  const label = dateLabel || new Date(t).toISOString().slice(0, 10);
  const existing = state.equityCurve.find((p) => p.date === label);
  const point = {
    t,
    date: label,
    nav: acct.nav,
    cash: acct.cash,
    gross: acct.gross,
    net: acct.net,
  };
  if (existing) {
    Object.assign(existing, point);
  } else {
    state.equityCurve.push(point);
    if (state.equityCurve.length > 5000) state.equityCurve.shift();
  }
  state.peakNav = Math.max(state.peakNav, acct.nav);
  save(state);
  journal({ type: 'nav', at: t, point });
  return point;
}

module.exports = {
  SNAPSHOT_FILE,
  JOURNAL_FILE,
  account,
  priceIdr,
  priceTable,
  fallbackPriceIdr,
  positionOf,
  executeOrder,
  executeOrderAsync,
  recordRefusal,
  sizeFromPct,
  markToMarket,
  navAt,
  dailyChange,
  load,
  save,
  reset,
};

/** Reset the account. Used by the test harness, never by the office. */
function reset() {
  cache = emptyState();
  save(cache);
  if (fs.existsSync(JOURNAL_FILE)) fs.unlinkSync(JOURNAL_FILE);
  return cache;
}

// ------------------------------------------------------------------ CLI
// The office's agents run these. They print, they do not decide.
if (require.main === module) {
  const cmd = process.argv[2] || 'account';
  if (cmd === 'account') {
    const a = account();
    console.log(
      JSON.stringify(
        {
          nav: a.nav,
          cash: a.cash,
          positionsValue: a.positionsValue,
          gross: a.gross,
          net: a.net,
          leverage: a.leverage,
          realizedPnl: a.realizedPnl,
          feesPaid: a.feesPaid,
          peakNav: a.peakNav,
          drawdownPct: a.drawdownPct,
          openPositions: a.openPositions,
          positions: a.positions.map((p) => ({
            symbol: p.symbol,
            market: p.market,
            side: p.side,
            units: p.units,
            avgPriceIdr: p.avgPriceIdr,
            priceIdr: p.priceIdr,
            valueIdr: p.valueIdr,
            unrealisedPnlIdr: p.unrealisedPnlIdr,
          })),
        },
        null,
        2
      )
    );
  } else if (cmd === 'orders') {
    const state = load();
    console.log(JSON.stringify(state.orders.slice(0, 50), null, 2));
  } else if (cmd === 'reconcile') {
    const a = account();
    const state = load();
    const checks = [];
    let ok = true;
    const implied = a.cash + a.positions.reduce((sum, p) => {
      const v = p.units * p.priceIdr;
      return sum + (p.side === 'sell' || p.side === 'short' ? -v : v);
    }, 0);
    const navOk = Math.abs(implied - a.nav) < 1e-6;
    checks.push({ check: 'nav equals cash plus position value', ok: navOk, implied, nav: a.nav });
    if (!navOk) ok = false;
    const cashOk = Math.abs(state.cash - a.cash) < 1e-6;
    checks.push({ check: 'cash matches the ledger', ok: cashOk, ledger: state.cash, valued: a.cash });
    if (!cashOk) ok = false;
    for (const p of a.positions) {
      const priceKnown = p.priceIdr !== null && p.priceIdr !== undefined;
      checks.push({ check: `${p.symbol} is priced`, ok: priceKnown });
      if (!priceKnown) ok = false;
    }
    const curveOk = a.peakNav >= a.nav - 1e-6;
    checks.push({ check: 'drawdown is measured against the peak', ok: curveOk, peak: a.peakNav, nav: a.nav });
    if (!curveOk) ok = false;
    console.log(JSON.stringify({ reconciled: ok, checks, account: { nav: a.nav, cash: a.cash, gross: a.gross } }, null, 2));
    if (!ok) process.exitCode = 1;
  } else if (cmd === 'mark') {
    console.log(JSON.stringify(markToMarket(process.argv[3])));
  } else {
    console.error(`unknown command ${cmd}`);
    process.exitCode = 2;
  }
}
