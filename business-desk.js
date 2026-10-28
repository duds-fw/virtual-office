'use strict';
/**
 * business-desk.js — the office's trading day, run by code.
 *
 * The office is an agency of agents, but the money is not their business. An
 * unattended delegation may not run a shell command: the approval it would
 * wait for never arrives and the work is lost. So the agents do the part that
 * needs judgement — research, thesis, validation — and this module does the
 * part that must be arithmetic.
 *
 * One run of the desk, in order:
 *
 *   1. refresh    the market cache, from the keyless providers
 *   2. import     the agents' decisions: strategy proposals and verdicts
 *   3. sweep      the declared candidate menu against the cached series
 *   4. trade      every promoted strategy's target weight, through the risk
 *                 engine, into the simulated portfolio
 *   5. snapshot   what the agents read, and what the owner is told
 *
 * Two properties matter more than the rest.
 *
 * **No agent can open risk.** An order only exists if a strategy is promoted
 * in the registry, and the registry only changes when a proposal and an
 * independent verdict are both on file and the measured criteria are met
 * again at the moment of promotion.
 *
 * **Nothing is estimated.** Every number in the snapshot comes from a cached
 * series, the portfolio ledger or the risk engine. If a price is unknown the
 * order is refused, not guessed.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');
const clock = require('./business-clock');
const market = require('./market-data');
const portfolio = require('./portfolio');
const riskEngine = require('./risk-engine');
const strategy = require('./strategy');

const STATE_DIR = process.env.AGENCY_STATE_DIR || path.join(__dirname, 'state');
const SNAPSHOT_FILE = path.join(STATE_DIR, 'business-snapshot.json');
const MARKET_FILE = path.join(STATE_DIR, 'business-market.json');
const CANDIDATES_FILE = path.join(STATE_DIR, 'business-candidates.json');
const RUN_FILE = path.join(STATE_DIR, 'business-desk.json');

const EXCHANGE = config.paths.exchange;
const PROPOSALS_DIR = path.join(EXCHANGE, 'strategies');
const VERDICTS_DIR = path.join(EXCHANGE, 'verdicts');

// The number of candidates the office keeps for the research agents. The
// sweep is a search over ~40 rules and ~27 instruments; the agents are given
// the shortlist, not the whole search.
const SHORTLIST = 40;

// ------------------------------------------------------------------ helpers

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return null;
  }
}

function writeJson(file, body) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(body, null, 2), 'utf8');
  fs.renameSync(tmp, file);
  return body;
}

/** The id a candidate carries: the instrument and the rule that made it. */
function candidateId(symbol, spec) {
  const params = Object.entries(spec.params || {})
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}${String(v).replace('.', '-')}`)
    .join('-');
  return `${symbol}-${spec.type}${params ? `-${params}` : ''}`;
}

/** The files in one inbox folder, parsed. A broken file is reported, not thrown. */
function readInbox(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith('.json')) continue;
    const file = path.join(dir, name);
    const body = readJson(file);
    if (!body || typeof body !== 'object') {
      out.push({ file, ok: false, reason: 'the file is not readable JSON' });
      continue;
    }
    out.push({ file, ok: true, body });
  }
  return out;
}

// ------------------------------------------------------------------ refresh

/**
 * Bring the market cache up to date.
 *
 * The refresh is skipped when it ran recently: the providers are free but
 * not infinite, and a cached daily bar does not change between sessions.
 */
async function refreshData({ force = false, now = Date.now() } = {}) {
  const run = readJson(RUN_FILE) || {};
  const last = Number(run.lastRefreshAt) || 0;
  const hours = config.trading.refreshHours;
  if (!force && last && now - last < hours * 3600 * 1000) {
    return { ok: true, skipped: true, reason: 'refreshed recently', lastRefreshAt: last };
  }
  try {
    await market.refreshFxRate();
    const rows = await market.refreshAll();
    const ok = rows.filter((r) => r.ok).length;
    const failed = rows.filter((r) => !r.ok).map((r) => `${r.symbol}: ${r.reason || 'failed'}`);
    writeJson(RUN_FILE, { ...(readJson(RUN_FILE) || {}), lastRefreshAt: Date.now() });
    console.log(`[business] market data refreshed: ${ok}/${rows.length} instruments`);
    if (failed.length) console.error(`[business] market data gaps: ${failed.join(', ')}`);
    return { ok: true, refreshed: ok, total: rows.length, failed };
  } catch (e) {
    console.error('[business] market refresh failed:', e.message);
    return { ok: false, reason: e.message };
  }
}

// ------------------------------------------------------------------- sweep

/**
 * Measure the declared candidate menu against the cached series.
 *
 * Every candidate is scored in-sample and out-of-sample by the backtester,
 * and the shortlist is ranked by whether it clears the promotion criteria
 * and then by its out-of-sample Sharpe. The menu is fixed in
 * business-config.js, so the search is the same every day.
 */
function sweep() {
  const menu = config.research.menu;
  const criteria = strategy.PROMOTION_CRITERIA;
  const rows = [];
  for (const spec of market.universe()) {
    if (!spec.enabled) continue;
    const bars = market.series(spec.symbol);
    if (!bars || bars.length < config.trading.minBars) continue;
    for (const rule of menu) {
      const evaluated = strategy.evaluate(bars, rule);
      if (!evaluated.ok) continue;
      const m = evaluated.metrics;
      const oos = m.outOfSample || {};
      const checks = {
        sharpe: (m.sharpe || 0) >= criteria.minSharpe,
        outOfSampleSharpe: (oos.sharpe || 0) >= criteria.requireOutOfSampleSharpe,
        trades: (m.trades || 0) >= criteria.minTrades,
        outOfSampleTrades: (oos.trades || 0) >= criteria.minOutOfSampleTrades,
        drawdown: (m.maxDrawdown || 0) <= criteria.maxDrawdown,
      };
      rows.push({
        id: candidateId(spec.symbol, rule),
        symbol: spec.symbol,
        market: spec.market,
        provider: spec.provider,
        currency: spec.currency,
        type: rule.type,
        params: rule.params || {},
        bars: evaluated.bars,
        from: evaluated.from,
        to: evaluated.to,
        metrics: {
          sharpe: m.sharpe,
          sortino: m.sortino,
          totalReturn: m.totalReturn,
          maxDrawdown: m.maxDrawdown,
          trades: m.trades,
          hitRate: m.hitRate,
          profitFactor: m.profitFactor,
          turnoverPct: m.turnoverPct,
          outOfSample: oos
            ? {
                sharpe: oos.sharpe,
                totalReturn: oos.totalReturn,
                maxDrawdown: oos.maxDrawdown,
                trades: oos.trades,
              }
            : null,
        },
        checks,
        passes: Object.values(checks).every(Boolean),
      });
    }
  }
  rows.sort((a, b) => {
    if (a.passes !== b.passes) return a.passes ? -1 : 1;
    const as = (a.metrics.outOfSample || {}).sharpe || 0;
    const bs = (b.metrics.outOfSample || {}).sharpe || 0;
    if (as !== bs) return bs - as;
    return b.metrics.sharpe - a.metrics.sharpe;
  });
  return { total: rows.length, candidates: rows.slice(0, SHORTLIST) };
}

// ------------------------------------------------------------------ import

/**
 * A strategy proposal, checked against the schema the research brief states.
 *
 * A proposal that names a rule the office does not have, or a symbol it does
 * not trade, is refused. The agent's job is the judgement; the shape of the
 * rule is the office's.
 */
function readProposal(body) {
  if (!body || typeof body !== 'object') return { ok: false, reason: 'not an object' };
  const id = String(body.id || '').trim();
  if (!id) return { ok: false, reason: 'no id' };
  const type = String(body.type || '').trim();
  if (!strategy.SIGNALS[type]) return { ok: false, reason: `unknown rule type "${type}"` };
  const symbols = Array.isArray(body.symbols) ? body.symbols.map(String) : [];
  if (!symbols.length) return { ok: false, reason: 'no symbols' };
  const universe = market.universe().map((s) => s.symbol);
  const unknown = symbols.filter((s) => !universe.includes(s));
  if (unknown.length) return { ok: false, reason: `not in the traded universe: ${unknown.join(', ')}` };
  const market0 = body.market || market.universe().find((s) => s.symbol === symbols[0]).market;
  return {
    ok: true,
    spec: {
      id,
      name: String(body.name || id),
      market: market0,
      symbols,
      type,
      params: body.params && typeof body.params === 'object' ? body.params : {},
      thesis: String(body.thesis || ''),
    },
  };
}

/**
 * Import the agents' decisions.
 *
 * A proposal enters the registry as research. A verdict of pass records the
 * validation and asks for promotion; the promotion itself is decided by
 * strategy.promote, which re-checks the measured criteria, so an agent's
 * "pass" is necessary but never sufficient.
 */
function importDecisions({ proposalsDir = PROPOSALS_DIR, verdictsDir = VERDICTS_DIR } = {}) {
  const outcomes = [];

  for (const file of readInbox(proposalsDir)) {
    if (!file.ok) {
      outcomes.push({ kind: 'proposal', file: file.file, ok: false, reason: file.reason });
      continue;
    }
    const parsed = readProposal(file.body);
    if (!parsed.ok) {
      outcomes.push({ kind: 'proposal', file: file.file, ok: false, reason: parsed.reason });
      continue;
    }
    const spec = parsed.spec;
    const bars = market.series(spec.symbols[0]);
    const evaluated = bars ? strategy.evaluate(bars, { type: spec.type, params: spec.params }) : null;
    // A proposal updates the rule; it never erases what the registry already
    // knows about the strategy's standing or its validation.
    const existing = strategy.get(spec.id);
    const record = strategy.upsert({
      ...(existing || {}),
      ...spec,
      status: existing && existing.status !== 'research' ? existing.status : 'research',
      metrics:
        evaluated && evaluated.ok
          ? evaluated.metrics
          : existing
            ? existing.metrics
            : null,
      validation: existing ? existing.validation : null,
    });
    outcomes.push({
      kind: 'proposal',
      file: file.file,
      ok: true,
      id: record.id,
      measured: Boolean(record.metrics),
    });
  }

  for (const file of readInbox(verdictsDir)) {
    if (!file.ok) {
      outcomes.push({ kind: 'verdict', file: file.file, ok: false, reason: file.reason });
      continue;
    }
    const body = file.body;
    const id = String(body.id || '').trim();
    const result = String(body.result || '').trim().toLowerCase();
    if (!id) {
      outcomes.push({ kind: 'verdict', file: file.file, ok: false, reason: 'no id' });
      continue;
    }
    if (!['pass', 'fail', 'retire'].includes(result)) {
      outcomes.push({
        kind: 'verdict',
        file: file.file,
        ok: false,
        reason: `result must be pass, fail or retire (got "${result}")`,
      });
      continue;
    }
    const existing = strategy.get(id);
    if (!existing) {
      outcomes.push({ kind: 'verdict', file: file.file, ok: false, reason: `no strategy "${id}"` });
      continue;
    }
    if (result === 'retire') {
      const reason = String(body.reason || body.notes || 'retired by the office');
      const retired = strategy.retire(id, reason);
      outcomes.push({ kind: 'verdict', file: file.file, ok: true, id, action: 'retired', reason });
      void retired;
      continue;
    }
    const validation = {
      result,
      validatedBy: String(body.validatedBy || ''),
      evidence: String(body.evidence || ''),
      notes: String(body.notes || ''),
      at: Date.now(),
    };
    strategy.upsert({ ...existing, validation });
    if (result !== 'pass') {
      outcomes.push({ kind: 'verdict', file: file.file, ok: true, id, action: 'recorded' });
      continue;
    }
    const promoted = strategy.promote(id, {
      validatedBy: validation.validatedBy,
      notes: validation.notes,
    });
    outcomes.push({
      kind: 'verdict',
      file: file.file,
      ok: promoted.ok,
      id,
      action: promoted.ok ? 'promoted' : 'refused',
      reason: promoted.ok ? '' : (promoted.failures || []).join('; '),
    });
  }

  return outcomes;
}

// ------------------------------------------------------------------- trade

/**
 * Turn the promoted strategies' target weights into orders.
 *
 * The desk does not decide what to hold. It asks each promoted strategy what
 * it wants on the latest bar, turns that into a notional from net asset
 * value, and submits the difference to the risk engine, which decides whether
 * the order is allowed. A position that changes side is closed first and
 * opened second, so the risk engine sees one change at a time.
 */
function trade() {
  const acct = portfolio.account();
  const decisions = [];
  const tradability = new Map(
    market.summary({ today: clock.dateKey() }).map((m) => [m.symbol, m])
  );
  let orders = 0;

  for (const s of strategy.list()) {
    if (s.status !== 'promoted') continue;
    for (const symbol of s.symbols || []) {
      if (orders >= config.trading.maxOrdersPerRun) {
        decisions.push({ strategyId: s.id, symbol, action: 'skipped', reason: 'daily order cap' });
        continue;
      }
      const bars = market.series(symbol);
      if (!bars || bars.length < config.trading.minBars) {
        decisions.push({ strategyId: s.id, symbol, action: 'skipped', reason: 'no usable series' });
        continue;
      }
      const tradable = tradability.get(symbol);
      if (tradable && !tradable.tradable) {
        decisions.push({
          strategyId: s.id,
          symbol,
          action: 'refused',
          reason: `data integrity: ${tradable.reasons.join('; ')}`,
        });
        continue;
      }
      let weight;
      try {
        weight = strategy.latestWeight(bars, { type: s.type, params: s.params });
      } catch (e) {
        decisions.push({ strategyId: s.id, symbol, action: 'skipped', reason: e.message });
        continue;
      }
      const price = portfolio.priceIdr(symbol);
      if (!price) {
        decisions.push({ strategyId: s.id, symbol, action: 'skipped', reason: 'no price' });
        continue;
      }

      const existing = portfolio.positionOf(portfolio.load(), symbol);
      const targetUnits = (acct.nav * config.trading.positionPct * weight) / price.idr;
      const currentUnits = existing ? (existing.side === 'buy' ? existing.units : -existing.units) : 0;
      let delta = targetUnits - currentUnits;

      if (Math.abs(delta) * price.idr < config.risk.minNotionalIdr && existing) {
        decisions.push({
          strategyId: s.id,
          symbol,
          action: 'skipped',
          reason: 'already at target',
        });
        continue;
      }

      // A change of side is two orders: close what is open, then open what
      // the rule asks for.
      if (existing && Math.sign(delta) !== Math.sign(currentUnits) && currentUnits !== 0) {
        const closeUnits = Math.abs(currentUnits);
        const close = riskEngine.submitOrder(
          {
            symbol,
            market: s.market,
            side: existing.side === 'buy' ? 'sell' : 'buy',
            units: closeUnits,
            type: 'market',
            reason: `${s.id}: target weight changed sign`,
            strategyId: s.id,
          },
          { source: 'desk' }
        );
        decisions.push({
          strategyId: s.id,
          symbol,
          action: close.ok ? 'closed' : 'refused',
          side: existing.side,
          units: closeUnits,
          reason: close.ok ? '' : close.reason,
          violations: close.ok ? [] : (close.verdict || {}).violations,
        });
        if (!close.ok) continue;
        orders += 1;
        delta = targetUnits;
      }

      if (Math.abs(delta) * price.idr < config.risk.minNotionalIdr) {
        decisions.push({
          strategyId: s.id,
          symbol,
          action: 'skipped',
          reason: 'below the notional floor',
        });
        continue;
      }
      const intent = {
        symbol,
        market: s.market,
        side: delta > 0 ? 'buy' : 'sell',
        units: Math.abs(delta),
        type: 'market',
        reason: `${s.id}: target weight ${weight.toFixed(2)}`,
        strategyId: s.id,
      };
      const result = riskEngine.submitOrder(intent, { source: 'desk' });
      decisions.push({
        strategyId: s.id,
        symbol,
        action: result.ok ? 'opened' : 'refused',
        side: intent.side,
        units: intent.units,
        weight,
        notionalIdr: Math.abs(delta * price.idr),
        reason: result.ok ? '' : result.reason,
        violations: result.ok ? [] : (result.verdict || {}).violations,
      });
      if (result.ok) orders += 1;
    }
  }

  return { orders, decisions };
}

// ---------------------------------------------------------------- snapshot

/** What the agents read about the market, and what the owner is told about it. */
function marketSnapshot() {
  const rows = market.summary({ today: clock.dateKey() });
  return {
    date: clock.dateKey(),
    generatedAt: Date.now(),
    instruments: rows,
    gaps: market.gaps(),
  };
}

/** What the agents read about the account, the risk state and the day's work. */
function accountSnapshot(decisions = []) {
  const acct = portfolio.account();
  const state = portfolio.load();
  return {
    date: clock.dateKey(),
    generatedAt: Date.now(),
    capital: config.capital,
    account: {
      nav: acct.nav,
      cash: acct.cash,
      gross: acct.gross,
      net: acct.net,
      leverage: acct.leverage,
      realizedPnl: acct.realizedPnl,
      feesPaid: acct.feesPaid,
      drawdownPct: acct.drawdownPct,
      openPositions: acct.openPositions,
    },
    positions: acct.positions.map((p) => ({
      symbol: p.symbol,
      market: p.market,
      side: p.side,
      units: p.units,
      priceIdr: p.priceIdr,
      valueIdr: p.valueIdr,
      unrealisedPnlIdr: p.unrealisedPnlIdr,
    })),
    orders: (state.orders || []).slice(0, 30),
    fills: (state.fills || []).slice(0, 30),
    risk: {
      killSwitch: riskEngine.killSwitchEngaged(),
      limits: config.risk,
      tradesToday: riskEngine.tradesToday(state),
    },
    strategies: strategy.list(),
    decisions,
  };
}

// --------------------------------------------------------------------- run

/**
 * One trading day of the office.
 *
 * The order matters: the market data has to be fresh before anything is
 * measured against it, the agents' decisions have to be in the registry
 * before the desk trades, and the snapshot has to exist before the agents
 * are sent to read it.
 */
async function run({ now = Date.now(), forceRefresh = false } = {}) {
  const started = Date.now();
  const refresh = await refreshData({ force: forceRefresh, now });

  const imported = importDecisions();
  const refusedImports = imported.filter((o) => !o.ok);
  if (refusedImports.length) {
    console.error(
      `[business] ${refusedImports.length} decision(s) refused: ` +
        refusedImports.map((o) => `${path.basename(o.file)} (${o.reason})`).join(', ')
    );
  }

  // The sweep is a search over the whole menu, and the menu only changes when
  // the data does. It is repeated when the day turns over or when the cache
  // was refetched, and reused in between.
  const runState = readJson(RUN_FILE) || {};
  const today = clock.dateKey();
  const stale = runState.lastSweepDate !== today || Boolean(refresh.refreshed);
  let swept = readJson(CANDIDATES_FILE);
  if (stale || !swept || !Array.isArray(swept.candidates)) {
    const result = sweep();
    swept = {
      date: today,
      generatedAt: Date.now(),
      menuSize: config.research.menu.length,
      criteria: strategy.PROMOTION_CRITERIA,
      evaluated: result.total,
      candidates: result.candidates,
    };
    writeJson(CANDIDATES_FILE, swept);
    writeJson(RUN_FILE, { ...(readJson(RUN_FILE) || {}), lastSweepDate: today });
  }

  const traded = trade();
  portfolio.markToMarket(clock.dateKey());

  const decisions = traded.decisions;
  writeJson(MARKET_FILE, marketSnapshot());
  writeJson(SNAPSHOT_FILE, accountSnapshot(decisions));

  const placed = decisions.filter((d) => d.action === 'opened' || d.action === 'closed').length;
  const refused = decisions.filter((d) => d.action === 'refused').length;
  console.log(
    `[business] desk run: ${traded.orders} order(s) placed, ${refused} refused, ` +
      `${swept.candidates.filter((c) => c.passes).length} candidate(s) clear the criteria`
  );

  return {
    ok: true,
    refresh,
    imported,
    candidates: swept.candidates.length,
    candidatesPassing: swept.candidates.filter((c) => c.passes).length,
    decisions,
    orders: traded.orders,
    placed,
    refused,
    durationMs: Date.now() - started,
  };
}
module.exports = {
  SNAPSHOT_FILE,
  MARKET_FILE,
  CANDIDATES_FILE,
  PROPOSALS_DIR,
  VERDICTS_DIR,
  candidateId,
  sweep,
  importDecisions,
  trade,
  refreshData,
  run,
};

// ------------------------------------------------------------------ CLI
// The office runs this on its own clock. It is here so that the owner can
// run a trading day by hand and see what it did.
if (require.main === module) {
  const cmd = process.argv[2] || 'run';
  (async () => {
    try {
      if (cmd === 'run') {
        const result = await run();
        console.log(JSON.stringify({
          ok: result.ok,
          orders: result.orders,
          placed: result.placed,
          refused: result.refused,
          candidates: result.candidates,
          candidatesPassing: result.candidatesPassing,
          imported: result.imported.map((o) => ({ kind: o.kind, id: o.id || null, ok: o.ok, reason: o.reason || '' })),
          decisions: result.decisions,
        }, null, 2));
        return;
      }
      if (cmd === 'sweep') {
        const result = sweep();
        console.log(JSON.stringify(result.candidates.map((c) => ({
          id: c.id, symbol: c.symbol, passes: c.passes, checks: c.checks,
          sharpe: c.metrics.sharpe, oosSharpe: (c.metrics.outOfSample || {}).sharpe,
          trades: c.metrics.trades, maxDrawdown: c.metrics.maxDrawdown,
        })), null, 2));
        return;
      }
      if (cmd === 'import') {
        console.log(JSON.stringify(importDecisions(), null, 2));
        return;
      }
      console.error(`unknown command: ${cmd}`);
      process.exit(2);
    } catch (e) {
      console.error(`[business] desk failed: ${e.message}`);
      process.exit(1);
    }
  })();
}
