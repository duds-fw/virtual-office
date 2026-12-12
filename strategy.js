'use strict';
/**
 * strategy.js — the research substrate of the Virtual Stockbroker Company.
 *
 * Two things live here:
 *
 * 1. **The strategy registry.** Every strategy the office has, what it is,
 *    what it has earned, and whether it may trade. A strategy starts in
 *    research, and may only be promoted — which is what lets it open risk —
 *    after independent validation passes. The risk engine reads this file,
 *    so promotion is a fact on disk rather than a promise in a prompt.
 *    A standing is not a title either: a promoted strategy whose measurement
 *    no longer clears the floor is demoted, and the demotion is recorded.
 *
 * 2. **The backtester.** A deterministic, cost-aware simulation of a rule
 *    over historical bars. It is deliberately simple: it can be wrong, but
 *    it cannot flatter a strategy. Costs are charged on both sides, the
 *    signal for a bar is computed from data up to and including that bar,
 *    and the out-of-sample segment is scored separately so a rule that only
 *    works in-sample cannot be promoted.
 *
 * The office's research agents write and propose strategies; this module
 * measures them. It never decides that a strategy is good on its own.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');

const { STATE: STATE_DIR } = require('./site-paths');
const REGISTRY_FILE = path.join(STATE_DIR, 'strategies.json');
const OUT_OF_SAMPLE = 0.3; // the last 30% of bars is held out

/** What a strategy must show before it may be promoted. */
const PROMOTION_CRITERIA = {
  minSharpe: 1.0,
  maxDrawdown: 0.25,
  minTrades: 30,
  minOutOfSampleTrades: 10,
  requireOutOfSampleSharpe: 0.5,
};

if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });

// ---------------------------------------------------------------- registry

function readRegistry() {
  if (!fs.existsSync(REGISTRY_FILE)) return { strategies: [], history: [] };
  try {
    const body = JSON.parse(fs.readFileSync(REGISTRY_FILE, 'utf8'));
    if (Array.isArray(body)) return { strategies: body, history: [] };
    return { strategies: body.strategies || [], history: body.history || [] };
  } catch (e) {
    return { strategies: [], history: [] };
  }
}

function writeRegistry(body) {
  const rows = {
    strategies: body.strategies || [],
    history: Array.isArray(body.history) ? body.history : [],
  };
  const tmp = `${REGISTRY_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2), 'utf8');
  fs.renameSync(tmp, REGISTRY_FILE);
  return rows;
}

/**
 * The retained promotion and demotion history.
 *
 * A strategy record keeps one promotedAt and one demotedAt, so the office
 * cannot say which promotion stood behind an order that was placed before
 * the last one. The history is the retained record: every promotion and
 * every demotion, with the actor that made it, so the trail survives the
 * strategy being promoted again.
 *
 * A re-validation is neither. It is the measurement that confirms a standing
 * the office already holds, so it is recorded as its own action: a reader can
 * tell the one promotion from the measurements that keep it true, instead of
 * counting a hundred promotions that never happened.
 */
function history() {
  return readRegistry().history;
}

/**
 * Append one event to the retained history.
 *
 * A re-validation is the current state of a strategy, not an event in a
 * stream: the latest one replaces the previous one for the same strategy.
 * The desk re-measures every promoted strategy on every cycle, so appending
 * each confirmation would fill the retained history with the desk's own
 * heartbeat and push out the promotions and demotions it exists to keep.
 */
function recordHistory(entry) {
  const body = readRegistry();
  if (entry.action === 'revalidated') {
    body.history = body.history.filter((h) => !(h.action === 'revalidated' && h.id === entry.id));
  }
  body.history.unshift(entry);
  if (body.history.length > 500) body.history.length = 500;
  writeRegistry(body);
  return entry;
}

/** Every strategy the office knows about. */
function list() {
  return readRegistry().strategies;
}

function get(id) {
  return list().find((s) => s.id === id) || null;
}

/**
 * The registry record for a strategy.
 *
 * Every field the registry knows about is named here, so a record can never
 * carry a half-written standing. The demotion fields are history: they are
 * kept from the record being replaced unless a caller states them.
 */
function buildRecord(strategy, existing = null) {
  return {
    id: strategy.id,
    name: strategy.name || strategy.id,
    market: strategy.market || null,
    symbols: strategy.symbols || [],
    type: strategy.type || null,
    params: strategy.params || {},
    thesis: strategy.thesis || '',
    status: strategy.status || 'research',
    metrics: strategy.metrics || null,
    validation: strategy.validation || null,
    promotedAt: strategy.promotedAt || null,
    promotedBy: strategy.promotedBy || null,
    demotedAt: 'demotedAt' in strategy ? strategy.demotedAt : (existing ? existing.demotedAt || null : null),
    demotedBy: 'demotedBy' in strategy ? strategy.demotedBy : (existing ? existing.demotedBy || null : null),
    notes: strategy.notes || '',
    createdAt: (existing && existing.createdAt) || strategy.createdAt || Date.now(),
    updatedAt: Date.now(),
  };
}

/** Record a strategy, or update it if it already exists. */
function upsert(strategy) {
  const body = readRegistry();
  const idx = body.strategies.findIndex((s) => s.id === strategy.id);
  const existing = idx >= 0 ? body.strategies[idx] : null;
  const record = buildRecord(strategy, existing);
  if (existing) {
    // A status may not slide backwards through the registry: a retired or
    // promoted strategy keeps its standing unless it is explicitly reset.
    // The demotion is the explicit reset, and it has its own operation.
    if (['promoted', 'retired'].includes(existing.status) && record.status === 'research') {
      record.status = existing.status;
    }
    body.strategies[idx] = record;
  } else {
    body.strategies.push(record);
  }
  writeRegistry(body);
  return record;
}

/**
 * Check a measurement against the promotion criteria.
 *
 * The floor is applied in one place, so promotion and the desk's
 * re-measurement can never disagree about what "clears the criteria" means.
 * The failures are the sentences that go into the record, so what is written
 * down is the measurement itself and not a paraphrase of it.
 */
function evaluateCriteria(metrics) {
  const m = metrics || {};
  const oos = m.outOfSample || {};
  const checks = {
    sharpe: Number(m.sharpe) >= PROMOTION_CRITERIA.minSharpe,
    outOfSampleSharpe: Number(oos.sharpe) >= PROMOTION_CRITERIA.requireOutOfSampleSharpe,
    trades: Number(m.trades || 0) >= PROMOTION_CRITERIA.minTrades,
    outOfSampleTrades: Number(oos.trades || 0) >= PROMOTION_CRITERIA.minOutOfSampleTrades,
    drawdown: Number(m.maxDrawdown || 0) <= PROMOTION_CRITERIA.maxDrawdown,
  };
  const failures = [];
  if (!checks.sharpe) {
    failures.push(`sharpe ${(m.sharpe ?? 0).toFixed(2)} is below ${PROMOTION_CRITERIA.minSharpe}`);
  }
  if (!checks.outOfSampleSharpe) {
    failures.push(
      `out-of-sample sharpe ${(oos.sharpe ?? 0).toFixed(2)} is below ${PROMOTION_CRITERIA.requireOutOfSampleSharpe}`
    );
  }
  if (!checks.trades) {
    failures.push(`${m.trades || 0} trades is below ${PROMOTION_CRITERIA.minTrades}`);
  }
  if (!checks.outOfSampleTrades) {
    failures.push(`${oos.trades || 0} out-of-sample trades is below ${PROMOTION_CRITERIA.minOutOfSampleTrades}`);
  }
  if (!checks.drawdown) {
    failures.push(
      `max drawdown ${(Number(m.maxDrawdown) * 100).toFixed(1)}% is above ${(PROMOTION_CRITERIA.maxDrawdown * 100).toFixed(0)}%`
    );
  }
  return { ok: failures.length === 0, checks, failures };
}

/**
 * The sentence that describes a measurement.
 *
 * It is written from the numbers it describes, so a record can never claim a
 * figure that its own metrics do not carry: the note and the metrics are the
 * same measurement, and the floors are named so a reader can see what the
 * measurement was measured against.
 *
 * The criteria and the sentence that quotes them live together, so the note
 * can never be measured against a different floor than the one the promotion
 * check applies.
 */
function measurementNotes(metrics) {
  const m = metrics || {};
  const oos = m.outOfSample || {};
  const c = PROMOTION_CRITERIA;
  return (
    `measured: sharpe ${(Number(m.sharpe) || 0).toFixed(2)} (floor ${c.minSharpe}), ` +
    `held-out sharpe ${(Number(oos.sharpe) || 0).toFixed(2)} (floor ${c.requireOutOfSampleSharpe}), ` +
    `${Number(m.trades) || 0} trades (floor ${c.minTrades}), ` +
    `${Number(oos.trades) || 0} held-out trades (floor ${c.minOutOfSampleTrades}), ` +
    `drawdown ${((Number(m.maxDrawdown) || 0) * 100).toFixed(1)}% (ceiling ${(c.maxDrawdown * 100).toFixed(0)}%)`
  );
}

/**
 * Promote a strategy, if it earns it.
 *
 * Promotion is the gate between research and money, so it checks the
 * measured evidence rather than trusting the caller: the metrics must be
 * present, they must clear the criteria, and an independent validation must
 * be on record. A strategy that fails is left in its current state with the
 * reason attached — unless it was already promoted and its own measurement
 * no longer clears the floor. Then the standing is dropped, because a
 * standing the measurement does not support may not be kept.
 */
function promote(id, { validatedBy = null, notes = '' } = {}) {
  const s = get(id);
  if (!s) return { ok: false, reason: 'unknown_strategy', id };
  const failures = [...evaluateCriteria(s.metrics).failures];
  if (!s.validation || s.validation.result !== 'pass') {
    failures.push('no independent validation on record');
  }
  if (!validatedBy) {
    failures.push('promotion needs the identity of the validating role');
  }
  if (failures.length) {
    if (s.status === 'promoted') {
      // The strategy was standing on a measurement that no longer holds:
      // the standing goes, and the reason goes with it. The actor is the
      // one that asked for the promotion, or the promotion check itself.
      const demoted = demote(id, `promotion refused: ${failures.join('; ')}`, {
        metrics: s.metrics,
        validation: s.validation,
        by: validatedBy || 'promotion-criteria',
      });
      return { ok: false, reason: 'criteria_not_met', failures, demoted: true, strategy: demoted.strategy };
    }
    upsert({ ...s, status: 'research', notes: failures.join('; ') });
    return { ok: false, reason: 'criteria_not_met', failures };
  }
  const promotedAt = Date.now();
  const promoted = upsert({
    ...s,
    status: 'promoted',
    promotedAt,
    promotedBy: validatedBy,
    notes,
  });
  recordHistory({
    // A strategy that already stands is being re-validated, not promoted a
    // second time: the promotion is the event, and a later measurement that
    // still clears the floor is the confirmation of it. The first promotion
    // keeps its own action, so the ledger says how often a strategy was
    // promoted and how often its standing was re-measured.
    action: s.status === 'promoted' ? 'revalidated' : 'promoted',
    id,
    at: promotedAt,
    by: validatedBy,
    reason: notes || '',
  });
  return { ok: true, strategy: promoted };
}

/**
 * Record a re-validation of a strategy that already stands.
 *
 * The desk re-measures every promoted strategy on every cycle. A measurement
 * that still clears the floor does not promote the strategy again — it
 * confirms the promotion it already has — so it is written down as a
 * re-validation: the record carries the fresh measurement, and the retained
 * history carries one re-validation row per strategy, replaced on each
 * cycle rather than appended.
 *
 * It refuses a strategy that is not promoted. A re-validation confirms a
 * standing; it may never create one, or it would be a promotion that never
 * passed the promotion gate.
 */
function revalidate(id, { metrics = null, validation = null, by = 'desk-remeasurement', reason = '', at = Date.now() } = {}) {
  const s = get(id);
  if (!s) return { ok: false, reason: 'unknown_strategy', id };
  if (s.status !== 'promoted') return { ok: false, reason: 'not_promoted', id };
  const record = upsert({
    ...s,
    status: 'promoted',
    metrics: metrics || s.metrics,
    validation: validation || s.validation,
    // The note is written from the measurement the record now carries. A
    // re-measurement rewrites the metrics, so a note that still quoted the
    // older measurement would put a figure on the record that its own
    // metrics do not carry — the note and the metrics are one measurement.
    notes: metrics ? measurementNotes(metrics) : s.notes,
  });
  recordHistory({ action: 'revalidated', id, at, by, reason: reason || '' });
  return { ok: true, strategy: record };
}

/** Retire a promoted strategy. It may not open risk afterwards. */
function retire(id, reason = '') {
  const s = get(id);
  if (!s) return { ok: false, reason: 'unknown_strategy', id };
  const updated = upsert({ ...s, status: 'retired', notes: reason });
  return { ok: true, strategy: updated };
}

/**
 * Drop a promoted strategy's standing back to research.
 *
 * Demotion is a decision, so it is recorded: the strategy goes back to
 * research, the reason is kept in its notes, the moment it happened is kept
 * in demotedAt and the actor that made it is kept in demotedBy. The event is
 * also appended to the retained history, so the trail outlives the record it
 * was written on. It is never implicit — upsert() will not do it, because a
 * record written by an agent must not silently take a promoted strategy off
 * the desk. Only this operation, and the callers that state why, can.
 */
function demote(id, reason = '', { metrics = null, validation = null, by = null, at = Date.now() } = {}) {
  const s = get(id);
  if (!s) return { ok: false, reason: 'unknown_strategy', id };
  const body = readRegistry();
  const idx = body.strategies.findIndex((x) => x.id === id);
  if (idx < 0) return { ok: false, reason: 'unknown_strategy', id };
  // A demotion is a decision, so it always names the actor that made it: a
  // demotion with no accountable actor breaks the trail it exists to keep.
  const actor = by || 'office';
  const record = buildRecord(
    {
      ...s,
      status: 'research',
      metrics: metrics || s.metrics,
      validation: validation || s.validation,
      notes: reason || s.notes,
      demotedAt: at,
      demotedBy: actor,
    },
    body.strategies[idx]
  );
  body.strategies[idx] = record;
  writeRegistry(body);
  recordHistory({ action: 'demoted', id, at, by: actor, reason: reason || '' });
  return { ok: true, strategy: record };
}

// --------------------------------------------------------------- indicators

function sma(values, period) {
  const out = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

function stdev(values) {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

// ----------------------------------------------------------------- signals

/**
 * The signal library.
 *
 * Each signal returns a target weight in [-1, 1] for a bar, computed from
 * that bar's data and earlier. A weight of 0 is flat. Weights are targets,
 * not orders: the backtester turns them into positions and charges for the
 * trading they cause.
 */
const SIGNALS = {
  buy_hold: (bars) => new Array(bars.length).fill(1),

  trend: (bars, params) => {
    const fast = params.fast || 20;
    const slow = params.slow || 60;
    const closes = bars.map((b) => b.c);
    const f = sma(closes, fast);
    const s = sma(closes, slow);
    return bars.map((_, i) => {
      if (f[i] === null || s[i] === null || s[i] === 0) return 0;
      return f[i] > s[i] ? 1 : 0;
    });
  },

  momentum: (bars, params) => {
    const lookback = params.lookback || 20;
    const threshold = params.threshold || 0;
    const closes = bars.map((b) => b.c);
    return bars.map((_, i) => {
      if (i < lookback || !closes[i - lookback]) return 0;
      const ret = closes[i] / closes[i - lookback] - 1;
      if (ret > threshold) return 1;
      if (ret < -threshold) return -1;
      return 0;
    });
  },

  mean_reversion: (bars, params) => {
    const period = params.period || 20;
    const entry = params.entry || 2;
    const closes = bars.map((b) => b.c);
    const mean = sma(closes, period);
    return bars.map((_, i) => {
      if (mean[i] === null) return 0;
      const sd = stdev(closes.slice(Math.max(0, i - period + 1), i + 1));
      if (!sd) return 0;
      const z = (closes[i] - mean[i]) / sd;
      if (z <= -entry) return 1;
      if (z >= entry) return -1;
      return 0;
    });
  },

  // RSI-based momentum: trades when RSI crosses overbought/oversold thresholds
  rsi_momentum: (bars, params) => {
    const period = params.period || 14;
    const overbought = params.overbought || 70;
    const oversold = params.oversold || 30;
    const closes = bars.map((b) => b.c);
    
    return bars.map((_, i) => {
      if (i < period) return 0;
      const deltas = closes.slice(i - period, i + 1).map((v, idx) => 
        idx === 0 ? 0 : v - closes[i - period + idx - 1]
      );
      const gains = deltas.map(d => d > 0 ? d : 0);
      const losses = deltas.map(d => d < 0 ? -d : 0);
      const avgGain = gains.reduce((a, b) => a + b, 0) / period;
      const avgLoss = losses.reduce((a, b) => a + b, 0) / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const rsi = 100 - 100 / (1 + rs);
      
      if (rsi >= overbought) return -1; // overbought: sell
      if (rsi <= oversold) return 1;    // oversold: buy
      return 0;
    });
  },

  // Bollinger Bands: mean reversion using band crossovers
  bollinger_bands: (bars, params) => {
    const period = params.period || 20;
    const stddev_mult = params.stddev_mult || 2;
    const closes = bars.map((b) => b.c);
    const mean = sma(closes, period);
    
    return bars.map((_, i) => {
      if (mean[i] === null) return 0;
      const slice = closes.slice(Math.max(0, i - period + 1), i + 1);
      const sd = stdev(slice);
      const upper = mean[i] + stddev_mult * sd;
      const lower = mean[i] - stddev_mult * sd;
      const close = closes[i];
      
      if (close <= lower) return 1;    // below lower band: buy
      if (close >= upper) return -1;   // above upper band: sell
      return 0;
    });
  },

  // Multi-timeframe momentum: combines fast and slow momentum signals
  multi_momentum: (bars, params) => {
    const fast_lookback = params.fast_lookback || 10;
    const slow_lookback = params.slow_lookback || 30;
    const threshold = params.threshold || 0.01;
    const closes = bars.map((b) => b.c);
    
    return bars.map((_, i) => {
      if (i < slow_lookback) return 0;
      
      // Fast momentum signal
      const fastRet = closes[i] / closes[i - fast_lookback] - 1;
      // Slow momentum signal
      const slowRet = closes[i] / closes[i - slow_lookback] - 1;
      
      // Signal when both agree and cross threshold
      const fastSignal = fastRet > threshold ? 1 : fastRet < -threshold ? -1 : 0;
      const slowSignal = slowRet > threshold ? 1 : slowRet < -threshold ? -1 : 0;
      
      // Only trade when both signals agree (or slow is flat and fast is strong)
      if (fastSignal === slowSignal && fastSignal !== 0) return fastSignal;
      if (slowSignal !== 0 && fastSignal === slowSignal) return fastSignal;
      return 0;
    });
  },

  // Dual moving average crossover with volume confirmation
  // (Note: requires bars with volume; volume is optional, signal works without it)
  dual_ma_crossover: (bars, params) => {
    const fast = params.fast || 12;
    const slow = params.slow || 26;
    const closes = bars.map((b) => b.c);
    const f = sma(closes, fast);
    const s = sma(closes, slow);
    
    return bars.map((_, i) => {
      if (f[i] === null || s[i] === null || s[i] === 0) return 0;
      
      // Get signal from crossover
      let signal = 0;
      if (i > 0 && f[i - 1] !== null && s[i - 1] !== null) {
        const wasBelowOrEqual = f[i - 1] <= s[i - 1];
        const nowAbove = f[i] > s[i];
        if (wasBelowOrEqual && nowAbove) signal = 1; // crossover up
        
        const wasAbove = f[i - 1] > s[i - 1];
        const nowBelowOrEqual = f[i] <= s[i];
        if (wasAbove && nowBelowOrEqual) signal = -1; // crossover down
      }
      
      return signal;
    });
  },
};

// --------------------------------------------------------------- backtest

/**
 * The target weight a rule asks for on the most recent bar.
 *
 * This is what the desk trades: not a share count, but a weight in [-1, 1]
 * that the desk turns into a notional from net asset value. The rule is
 * evaluated over the whole series and only the last weight is used, so the
 * signal for today never sees a bar after today.
 */
function latestWeight(bars, spec) {
  const signalFn = SIGNALS[spec.type];
  if (!signalFn) throw new Error(`unknown strategy type ${spec.type}`);
  if (!bars || !bars.length) return 0;
  const weights = signalFn(bars, spec.params || {});
  const w = weights[weights.length - 1];
  return Number.isFinite(w) ? w : 0;
}

/**
 * Score a strategy over a series of bars.
 *
 * The simulation holds at most one position in the instrument, sized from
 * net asset value, and pays the cost model on every change of position. It
 * uses no data after the bar it is acting on.
 */
function backtest(bars, { type = 'buy_hold', params = {}, capital = null, costBps = null } = {}) {
  const signalFn = SIGNALS[type];
  if (!signalFn) throw new Error(`unknown strategy type ${type}`);
  const startCapital = capital ?? config.capital.amount;
  const bps = costBps ?? config.costs.oneWayBps;
  const costRate = bps / 10_000;

  if (!bars || bars.length < 3) {
    return { ok: false, reason: 'not_enough_bars', bars: bars ? bars.length : 0 };
  }

  const weights = signalFn(bars, params);
  let cash = startCapital;
  let units = 0;
  let equity = [];
  let trades = 0;    // closed portions: the number of round trips
  let changes = 0;   // position changes: the number of orders placed
  let turnover = 0;
  let wins = 0;
  let losses = 0;
  let grossWin = 0;
  let grossLoss = 0;
  let entryPrice = null; // the average price of the position currently held

  for (let i = 0; i < bars.length; i += 1) {
    const price = bars[i].c;
    const target = weights[i];
    const targetUnits = (cash + units * price) * target / price;

    const delta = targetUnits - units;
    if (Math.abs(delta) > 1e-12) {
      const notional = Math.abs(delta) * price;
      const cost = notional * costRate;
      turnover += notional;
      changes += 1;

      const reducing = units !== 0 && Math.sign(delta) !== Math.sign(units);
      if (reducing) {
        // The closed portion is a round trip: book its result before the
        // position changes shape.
        const closed = Math.min(Math.abs(delta), Math.abs(units));
        const pnl = (price - entryPrice) * closed * Math.sign(units);
        trades += 1;
        if (pnl > 0) {
          wins += 1;
          grossWin += pnl;
        } else {
          losses += 1;
          grossLoss += Math.abs(pnl);
        }
        if (delta > 0) {
          cash -= notional + cost;
        } else {
          cash += notional - cost;
        }
        const remaining = Math.abs(units) - closed;
        const stillSameSide = Math.sign(target) === Math.sign(units);
        units = stillSameSide ? Math.sign(units) * remaining : targetUnits;
        if (Math.abs(units) <= 1e-12) {
          units = 0;
          entryPrice = null;
        } else if (!stillSameSide) {
          // Reversed straight through: the old side is closed and a new one
          // opens on the other side of the book.
          entryPrice = price;
        }
      } else {
        // Adding to the position held, or opening a new one.
        const sameSide = units === 0 || Math.sign(delta) === Math.sign(units);
        if (delta > 0) {
          cash -= notional + cost;
        } else {
          cash += notional - cost;
        }
        entryPrice =
          units === 0
            ? price
            : (entryPrice * Math.abs(units) + price * Math.abs(delta)) /
              (Math.abs(units) + Math.abs(delta));
        units = targetUnits;
        if (!sameSide) entryPrice = price;
      }
    }
    equity.push(cash + units * price);
  }

  const metrics = computeMetrics(equity, {
    trades,
    changes,
    wins,
    losses,
    grossWin,
    grossLoss,
    turnover,
    startCapital,
  });
  return {
    ok: true,
    type,
    params,
    bars: bars.length,
    from: bars[0].t,
    to: bars[bars.length - 1].t,
    metrics,
    equity,
  };
}

/**
 * Score a strategy in-sample and out-of-sample.
 *
 * The split is on time and is not chosen by the researcher: the last 30% of
 * the bars are held out, and both halves are reported. A rule that only
 * works on the half it was written against does not pass promotion.
 */
function evaluate(bars, spec) {
  const full = backtest(bars, spec);
  if (!full.ok) return full;
  const split = Math.floor(bars.length * (1 - OUT_OF_SAMPLE));
  const inSample = backtest(bars.slice(0, split), spec);
  const outSample = backtest(bars.slice(split), spec);
  return {
    ok: true,
    type: spec.type,
    params: spec.params || {},
    bars: bars.length,
    from: bars[0].t,
    to: bars[bars.length - 1].t,
    metrics: {
      ...full.metrics,
      inSample: inSample.ok ? inSample.metrics : null,
      outOfSample: outSample.ok ? outSample.metrics : null,
    },
  };
}

/** Performance statistics from an equity curve. */
function computeMetrics(equity, extra = {}) {
  const start = extra.startCapital ?? equity[0] ?? 0;
  const end = equity[equity.length - 1] ?? start;
  const totalReturn = start > 0 ? end / start - 1 : 0;

  const daily = [];
  for (let i = 1; i < equity.length; i += 1) {
    if (equity[i - 1] > 0) daily.push(equity[i] / equity[i - 1] - 1);
  }
  const vol = stdev(daily) * Math.sqrt(252);
  const mean = daily.length ? daily.reduce((a, b) => a + b, 0) / daily.length : 0;
  const periodsPerYear = 252;
  const years = daily.length / periodsPerYear;
  const cagr =
    years > 0 && start > 0 && end > 0 ? Math.pow(end / start, 1 / years) - 1 : 0;

  let peak = -Infinity;
  let maxDrawdown = 0;
  for (const v of equity) {
    peak = Math.max(peak, v);
    if (peak > 0) maxDrawdown = Math.max(maxDrawdown, (peak - v) / peak);
  }

  const downside = daily.filter((r) => r < 0);
  const downsideVol = stdev(downside) * Math.sqrt(252);
  const trades = extra.trades || 0;
  const wins = extra.wins || 0;
  const losses = extra.losses || 0;

  return {
    startCapital: start,
    endCapital: end,
    totalReturn,
    cagr,
    volatility: vol,
    sharpe: vol > 0 ? (mean * periodsPerYear) / vol : 0,
    sortino: downsideVol > 0 ? (mean * periodsPerYear) / downsideVol : 0,
    maxDrawdown,
    trades,
    changes: extra.changes || 0,
    wins,
    losses,
    hitRate: trades > 0 ? wins / trades : 0,
    profitFactor: extra.grossLoss > 0 ? (extra.grossWin || 0) / extra.grossLoss : extra.grossWin > 0 ? Infinity : 0,
    turnover: extra.turnover || 0,
    turnoverPct: start > 0 ? (extra.turnover || 0) / start : 0,
    bars: equity.length,
  };
}

module.exports = {
  REGISTRY_FILE,
  PROMOTION_CRITERIA,
  SIGNALS,
  list,
  get,
  history,
  upsert,
  evaluateCriteria,
  measurementNotes,
  promote,
  revalidate,
  demote,
  retire,
  backtest,
  evaluate,
  latestWeight,
  computeMetrics,
};

// ------------------------------------------------------------------ CLI
// The office's agents use these to propose, measure and promote strategies.
if (require.main === module) {
  const cmd = process.argv[2] || 'list';
  const market = require('./market-data');

  const flag = (name, fallback = null) => {
    const i = process.argv.indexOf(`--${name}`);
    return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
  };

  if (cmd === 'list') {
    const rows = list();
    console.log(
      JSON.stringify(
        rows.map((s) => ({
          id: s.id,
          name: s.name,
          market: s.market,
          symbols: s.symbols,
          status: s.status,
          params: s.params,
          metrics: s.metrics
            ? {
                sharpe: s.metrics.sharpe,
                maxDrawdown: s.metrics.maxDrawdown,
                trades: s.metrics.trades,
                outOfSampleSharpe: (s.metrics.outOfSample || {}).sharpe,
              }
            : null,
          validation: s.validation,
        })),
        null,
        2
      )
    );
  } else if (cmd === 'evaluate') {
    const id = process.argv[3];
    const s = get(id);
    if (!s) {
      console.error(`unknown strategy ${id}`);
      process.exitCode = 2;
    } else {
      // The rule's type is a field of the record, not of its params. Reading
      // the type out of params found nothing and fell back to buy_and_hold,
      // so this command reported the instrument's return under the name of
      // the rule. The measurement is the rule's own.
      const spec = { type: s.type || 'buy_hold', params: s.params || {} };
      const bars = market.series((s.symbols || [])[0]);
      if (!bars) {
        console.error(`no cached series for ${(s.symbols || [])[0]}`);
        process.exitCode = 2;
      } else {
        const ev = evaluate(bars, spec);
        console.log(JSON.stringify(ev.metrics, null, 2));
      }
    }
  } else if (cmd === 'upsert') {
    const id = process.argv[3];
    if (!id) {
      console.error('usage: strategy.js upsert <ID> --name "<name>" --market <market> --symbols <A,B>');
      process.exitCode = 2;
    } else {
      const record = upsert({
        id,
        name: flag('name', id),
        market: flag('market'),
        symbols: String(flag('symbols', '')).split(',').map((s) => s.trim()).filter(Boolean),
        params: JSON.parse(flag('params', '{"type":"buy_hold"}')),
        thesis: flag('thesis', ''),
        status: 'research',
      });
      console.log(JSON.stringify(record, null, 2));
    }
  } else if (cmd === 'promote') {
    const id = process.argv[3];
    const res = promote(id, { validatedBy: flag('validated-by', 'quality_assurance'), notes: flag('notes', '') });
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exitCode = 1;
  } else if (cmd === 'retire') {
    const res = retire(process.argv[3], flag('reason', ''));
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'demote') {
    const res = demote(process.argv[3], flag('reason', ''), { by: flag('by', null) });
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.error(`unknown command ${cmd}`);
    process.exitCode = 2;
  }
}
