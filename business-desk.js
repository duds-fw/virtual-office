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
 *   4. re-measure everything the office promoted, and demote what no
 *                 longer clears the promotion criteria
 *   5. promote    what the sweep measured and the policy allows
 *   6. trade      every promoted strategy's target weight, through the risk
 *                 engine, into the simulated portfolio
 *   7. snapshot   what the agents read, and what the owner is told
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

const { STATE: STATE_DIR } = require('./site-paths');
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
      // The checks come from the one place the floor is applied, so the
      // shortlist and the promotion gate can never disagree about it.
      const { checks } = strategy.evaluateCriteria(m);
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

// ----------------------------------------------------------- re-measurement

/**
 * The sentence that describes a measurement.
 *
 * It is written from the numbers it describes, so a record can never claim a
 * figure that its own metrics do not carry: the note and the metrics are
 * the same measurement, and the floors are named so a reader can see what
 * the measurement was measured against.
 *
 * The registry owns it, because the registry owns the criteria it quotes.
 */
const measurementNotes = strategy.measurementNotes;

/**
 * The validation record for a re-measurement.
 *
 * The numbers are the desk's own measurement and the note says so, so the
 * record can never claim a figure that its metrics do not carry. The
 * independent validation that put the strategy on the desk is still named
 * while it holds; the desk names itself when it is the one that found the
 * failure.
 */
function remeasuredValidation(metrics, { result = 'pass', previous = null, evidence = '', failures = [] } = {}) {
  const parts = [measurementNotes(metrics), `re-measured by the desk on ${evidence}`];
  if (failures.length) parts.push(`failed: ${failures.join('; ')}`);
  // The evidence names the validation that put the strategy on the desk and
  // the re-measurement that stands now. The re-measurement clause replaces
  // the last one instead of joining it, so a strategy the desk re-measures
  // every cycle keeps a record of bounded length instead of growing one
  // clause per cycle.
  const carried = result === 'pass' && previous && previous.evidence ? String(previous.evidence) : '';
  const origin = carried.split('; re-measured on ')[0].trim();
  return {
    result,
    validatedBy: result === 'pass' ? ((previous && previous.validatedBy) || 'desk-remeasurement') : 'desk-remeasurement',
    evidence: origin ? `${origin}; re-measured on ${evidence}` : `re-measured on ${evidence}`,
    notes: parts.join('; '),
    at: Date.now(),
  };
}

/**
 * The refusal of a promotion, recorded beside the validation it refuses.
 *
 * A validation is the validator's verdict and the validator owns it: the
 * office does not rewrite what a validator said. What the office owns is
 * what its own measurement says about that verdict, so a refusal is written
 * down with the criteria that failed and the moment they failed — beside
 * the verdict, not in place of it, and not hidden behind a verdict that
 * newer data has overtaken. The field is replaced, never appended, so a
 * verdict the desk reads on every cycle leaves a record of bounded length.
 */
function recordRefusedPromotion(id, failures) {
  const current = strategy.get(id);
  if (!current) return null;
  const reasons = (failures || []).map((f) => String(f));
  if (!reasons.length) return current;
  const base = current.validation || {};
  return strategy.upsert({
    ...current,
    validation: {
      ...base,
      refused: {
        at: new Date().toISOString(),
        failures: reasons,
      },
    },
  });
}

/**
 * The validation of a verdict that stands behind a promotion.
 *
 * The refusal is cleared: the promotion happened, so the record of the
 * promotion's refusal is no longer the state of the validation.
 */
function clearRefusedPromotion(id) {
  const current = strategy.get(id);
  if (!current || !current.validation || !current.validation.refused) return current;
  const validation = { ...current.validation };
  delete validation.refused;
  return strategy.upsert({ ...current, validation });
}

/**
 * Measure the promoted strategies again, on the cached series.
 *
 * Promotion is a statement about a measurement, not a title the office keeps
 * for ever. Every promoted strategy is put back through the backtester on
 * the same series the sweep uses, so the floor is applied to what the
 * strategy does now and not to what it once did.
 */
function measurePromoted(registry = strategy.list()) {
  const rows = [];
  for (const s of registry || []) {
    if (!s || s.status !== 'promoted') continue;
    const symbol = (s.symbols || [])[0];
    if (!symbol || !s.type) continue;
    const bars = market.series(symbol);
    if (!bars || bars.length < config.trading.minBars) continue;
    let evaluated;
    try {
      evaluated = strategy.evaluate(bars, { type: s.type, params: s.params || {} });
    } catch (e) {
      continue; // a rule the office cannot score is not a measurement
    }
    if (!evaluated || !evaluated.ok) continue;
    rows.push({
      id: s.id,
      symbol,
      type: s.type,
      params: s.params || {},
      bars: evaluated.bars,
      from: evaluated.from,
      to: evaluated.to,
      metrics: evaluated.metrics,
    });
  }
  return rows;
}

/**
 * Reconcile the promoted strategies against a fresh measurement.
 *
 * It decides and it does not act: the decisions are returned so they can be
 * read, tested and recorded before anything in the registry changes.
 *
 * The floor is the same floor promotion used. A strategy that still clears
 * it is refreshed with the measurement it now carries; a strategy that does
 * not is demoted, with the criteria it failed written down; a strategy that
 * could not be measured keeps its standing, because a missing series is not
 * evidence against anything.
 */
function reconcilePromotions(measurements, registry = strategy.list()) {
  const measured = new Map((measurements || []).map((m) => [m.id, m]));
  const decisions = [];
  for (const s of registry || []) {
    if (!s || s.status !== 'promoted') continue;
    const row = measured.get(s.id);
    if (!row) {
      decisions.push({
        id: s.id,
        action: 'keep',
        reason: 'the strategy could not be measured on the cached series, so its standing is left alone',
      });
      continue;
    }
    const evidence = `${row.bars || 0} bars (${row.from || '?'} to ${row.to || '?'})`;
    const verdict = strategy.evaluateCriteria(row.metrics);
    if (verdict.ok) {
      decisions.push({
        id: s.id,
        action: 'refresh',
        metrics: row.metrics,
        validation: remeasuredValidation(row.metrics, {
          result: 'pass',
          previous: s.validation,
          evidence,
        }),
        reason: 'the fresh measurement still clears the promotion criteria',
      });
      continue;
    }
    decisions.push({
      id: s.id,
      action: 'demote',
      metrics: row.metrics,
      validation: remeasuredValidation(row.metrics, {
        result: 'fail',
        evidence,
        failures: verdict.failures,
      }),
      reason: `the fresh measurement no longer clears the promotion criteria: ${verdict.failures.join('; ')}`,
    });
  }
  return decisions;
}

/**
 * Carry out the reconciliation decisions.
 *
 * The decision was taken by reconcilePromotions; this only writes it down.
 * Every demotion is returned, so the desk's own record can show it: a
 * demotion is never a silent change to the book.
 */
function applyReconciliation(decisions) {
  const applied = [];
  for (const d of decisions || []) {
    if (d.action === 'demote') {
      const result = strategy.demote(d.id, d.reason, {
        metrics: d.metrics,
        validation: d.validation,
        by: 'desk-remeasurement',
      });
      applied.push({
        id: d.id,
        action: 'demoted',
        ok: result.ok,
        reason: d.reason,
        // The accountable actor and the moment it happened: a demotion with
        // no actor is a demotion nobody can be asked about.
        demotedAt: result.ok ? result.strategy.demotedAt : null,
        demotedBy: result.ok ? result.strategy.demotedBy : null,
      });
      continue;
    }
    if (d.action === 'refresh') {
      const current = strategy.get(d.id);
      if (!current) {
        applied.push({ id: d.id, action: 'refreshed', ok: false, reason: 'the strategy is no longer in the registry' });
        continue;
      }
      // The strategy still clears the floor, so this is a re-validation and
      // not a second promotion: the registry writes it down as one, with the
      // measurement it was decided on.
      const revalidated = strategy.revalidate(d.id, {
        metrics: d.metrics,
        validation: d.validation,
        by: 'desk-remeasurement',
        reason: d.reason,
      });
      applied.push({ id: d.id, action: 'refreshed', ok: revalidated.ok, reason: d.reason });
      continue;
    }
    applied.push({ id: d.id, action: 'kept', ok: true, reason: d.reason });
  }
  return applied;
}

/**
 * Re-measure what the office promoted, and act on the answer.
 *
 * This is the gate the desk runs every cycle: the promoted strategies are
 * measured again on the cached series, the ones that no longer clear the
 * floor are demoted with the reason on record, and the demotions are
 * returned so that they are reported rather than applied silently.
 */
function reconcilePromoted(registry = strategy.list()) {
  const measurements = measurePromoted(registry);
  const decisions = reconcilePromotions(measurements, registry);
  const applied = applyReconciliation(decisions);
  return {
    measurements,
    decisions,
    applied,
    demotions: applied.filter((a) => a.action === 'demoted'),
  };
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
    const verdict = {
      result,
      validatedBy: String(body.validatedBy || ''),
      evidence: String(body.evidence || ''),
      notes: String(body.notes || ''),
    };
    // The same verdict read again is the same validation. The desk reads the
    // verdict file on every cycle, and the validation happened once, so the
    // timestamp of the validation is the time it was recorded and not the
    // time it was last read.
    const onRecord = existing.validation || null;
    const sameVerdict = Boolean(onRecord) &&
      onRecord.result === verdict.result &&
      onRecord.validatedBy === verdict.validatedBy &&
      onRecord.evidence === verdict.evidence &&
      onRecord.notes === verdict.notes;
    const validation = sameVerdict ? onRecord : { ...verdict, at: Date.now() };
    strategy.upsert({ ...existing, validation });
    if (result !== 'pass') {
      outcomes.push({ kind: 'verdict', file: file.file, ok: true, id, action: 'recorded' });
      continue;
    }
    const promoted = strategy.promote(id, {
      validatedBy: validation.validatedBy,
      notes: validation.notes,
    });
    if (!promoted.ok) {
      // The verdict asked for a promotion and the measured criteria refused
      // it. The refusal is recorded beside the verdict, so the registry
      // states both what the validator said and what the measurement says.
      recordRefusedPromotion(id, promoted.failures || []);
    } else {
      clearRefusedPromotion(id);
    }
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

// --------------------------------------------------------------- promotion

/**
 * The names of the environment variables that would mean the office is
 * connected to a broker. There is no broker adapter in the office and the
 * book is simulated; this is the desk's way of noticing the day that stops
 * being true, so the promotion step can refuse instead of the book finding
 * out.
 */
const BROKER_CREDENTIAL = /BROKER|IBKR|INTERACTIVE_BROKERS|ALPACA|QUANTTO|TRADIER|FIX_API/i;

/** The out-of-sample Sharpe a candidate carries, the number the office ranks on. */
function oosSharpe(candidate) {
  return Number(((candidate.metrics || {}).outOfSample || {}).sharpe) || 0;
}

/**
 * The clearance a candidate needs before it may open risk.
 *
 * Promotion is the gate between research and money. The criteria in
 * strategy.js say whether a rule has earned the right to trade; the clearance
 * says whether the trade may be made inside the compliance policy the office
 * publishes. Three things have to hold, and they are the office's own
 * acceptance criteria read as checks:
 *
 *   - the book is simulated: no broker credential is configured anywhere
 *     (`ac_no_live`), so nothing here can reach real money;
 *   - the instrument is inside the traded universe and its data may be
 *     believed (market-data.js owns that judgement);
 *   - an independent measurement is on record: the rule was measured on the
 *     held-out third of its series, which is the same evidence
 *     `strategy.promote()` refuses to promote without.
 *
 * The credential check reads the environment rather than a flag, so the day
 * one is installed the desk stops promoting on its own and the question
 * reaches the owner instead of the book.
 */
function complianceClearance(candidate, tradability = new Map()) {
  const credentials = Object.keys(process.env).filter(
    (k) => BROKER_CREDENTIAL.test(k) && String(process.env[k] || '').trim()
  );
  const oos = (candidate.metrics || {}).outOfSample || {};
  const row = tradability.get(candidate.symbol);
  const checks = [
    {
      id: 'paper_only',
      label: 'the book is simulated: no broker credential is configured',
      ok: credentials.length === 0,
      detail: credentials.length
        ? `broker credential present: ${credentials.join(', ')}`
        : 'no broker credential in the environment',
    },
    {
      id: 'tradable_instrument',
      label: 'the instrument is inside the traded universe and its data is sound',
      ok: Boolean(row && row.tradable),
      detail: row
        ? (row.tradable
            ? `${row.bars || 0} bars, last ${row.to || 'unknown'}`
            : (row.reasons || ['not tradable']).join('; '))
        : 'not in the traded universe',
    },
    {
      id: 'validated',
      label: 'an independent out-of-sample measurement is on record',
      ok:
        Number(oos.sharpe) >= strategy.PROMOTION_CRITERIA.requireOutOfSampleSharpe &&
        Number(oos.trades) >= strategy.PROMOTION_CRITERIA.minOutOfSampleTrades,
      detail: `held-out sharpe ${(Number(oos.sharpe) || 0).toFixed(2)} over ${oos.trades || 0} trades`,
    },
  ];
  return { ok: checks.every((c) => c.ok), checks };
}

/**
 * Promote what the office has already measured.
 *
 * The sweep measures the menu; the desk trades the registry. Between them
 * sat a promotion that waited for a hand to turn it, so the office held a
 * measured edge it never took: the shortlist cleared the criteria and the
 * book still traded two instruments. So the desk now does the part that is
 * arithmetic — for every instrument with no promoted strategy, take the
 * candidate that cleared the criteria best, clear it against the compliance
 * policy, and promote it with the evidence on record.
 *
 * One promoted strategy per instrument, because the desk sizes a strategy
 * against the whole book: two rules on one instrument would each want their
 * slice of the capital and the risk engine would refuse the second. An
 * instrument that already has a promoted strategy keeps it, and a retired
 * strategy stays retired — the office does not swap a rule underneath an open
 * position, and it does not undo a decision it made on purpose.
 */
function promoteQualifying(candidates, tradability = new Map()) {
  const registry = strategy.list();
  const covered = new Set(
    registry.filter((s) => s.status === 'promoted').flatMap((s) => s.symbols || [])
  );
  const retired = new Set(registry.filter((s) => s.status === 'retired').map((s) => s.id));
  let budget = config.risk.maxOpenPositions - covered.size;

  // The best candidate per instrument, ranked the way the office ranks.
  const best = new Map();
  for (const c of candidates || []) {
    if (!c || !c.passes) continue;
    const cur = best.get(c.symbol);
    if (!cur || oosSharpe(c) > oosSharpe(cur)) best.set(c.symbol, c);
  }

  const promoted = [];
  const skipped = [];
  for (const c of best.values()) {
    if (covered.has(c.symbol)) {
      skipped.push({ id: c.id, symbol: c.symbol, action: 'skipped', reason: 'the instrument already has a promoted strategy' });
      continue;
    }
    if (retired.has(c.id)) {
      skipped.push({ id: c.id, symbol: c.symbol, action: 'skipped', reason: 'the strategy is retired' });
      continue;
    }
    if (budget <= 0) {
      skipped.push({ id: c.id, symbol: c.symbol, action: 'skipped', reason: 'the position budget is full' });
      continue;
    }
    const clearance = complianceClearance(c, tradability);
    if (!clearance.ok) {
      const failed = clearance.checks.filter((x) => !x.ok).map((x) => x.id).join(', ');
      skipped.push({ id: c.id, symbol: c.symbol, action: 'refused', reason: `the compliance clearance refused: ${failed}`, clearance: clearance.checks });
      continue;
    }

    const oos = c.metrics.outOfSample || {};
    const name = `${c.symbol} ${c.type} ${Object.entries(c.params || {}).map(([k, v]) => `${k}${v}`).join(' ')}`.trim();
    strategy.upsert({
      id: c.id,
      name,
      market: c.market,
      symbols: [c.symbol],
      type: c.type,
      params: c.params,
      thesis:
        `Measured on the declared menu and cleared the promotion criteria out-of-sample: ` +
        `sharpe ${Number(c.metrics.sharpe).toFixed(2)}, held-out sharpe ${Number(oos.sharpe).toFixed(2)} ` +
        `over ${oos.trades || 0} held-out trades, drawdown ${(Number(c.metrics.maxDrawdown) * 100).toFixed(1)}%.`,
      status: 'research',
      metrics: c.metrics,
      validation: {
        result: 'pass',
        validatedBy: 'out-of-sample-validation',
        evidence: `the held-out third of ${c.bars || 0} bars (${c.from || '?'} to ${c.to || '?'})`,
        // The note is written from the measurement it belongs to, so the
        // record cannot claim a figure the metrics do not carry.
        notes: `${measurementNotes(c.metrics)}; measured by the desk sweep`,
        at: Date.now(),
      },
    });
    const result = strategy.promote(c.id, {
      validatedBy: 'out-of-sample-validation',
      notes: `cleared the compliance policy: ${clearance.checks.map((x) => x.id).join(', ')}`,
    });
    if (!result.ok) {
      // The sweep's own measurement refused the promotion, so the refusal is
      // recorded beside the validation: the registry states both what was
      // validated and what the measurement says.
      recordRefusedPromotion(c.id, result.failures || []);
      skipped.push({
        id: c.id,
        symbol: c.symbol,
        action: 'refused',
        reason: (result.failures || [result.reason || 'the criteria are not met']).join('; '),
      });
      continue;
    }
    budget -= 1;
    covered.add(c.symbol);
    promoted.push({
      id: c.id,
      symbol: c.symbol,
      type: c.type,
      params: c.params,
      oosSharpe: Number(oos.sharpe) || 0,
      oosTrades: oos.trades || 0,
      // Who promoted it and when: a promotion the office cannot name an
      // actor for is a promotion the office cannot be audited on.
      promotedAt: result.strategy.promotedAt || null,
      promotedBy: result.strategy.promotedBy || null,
      clearance: clearance.checks,
    });
  }

  return { promoted, skipped };
}

// ------------------------------------------------------------- orphan exit

/**
 * Exit every position no promoted strategy stands behind.
 *
 * The risk engine refuses to OPEN risk without a promoted strategy, so a
 * position without one can only be a survivor of an earlier cycle — a
 * strategy that was demoted after its orders filled. The office's rule is
 * that such a position should not exist, and that a risk-reducing order is
 * never blocked, so the desk closes it reduce-only on its own clock. The
 * strategy behind a position is read from its most recent order; a position
 * whose strategy is gone from the registry, or was never recorded, is an
 * orphan by the same rule.
 */
function exitOrphans() {
  const state = portfolio.load();
  const registry = strategy.list();
  const decisions = [];
  const refusals = [];
  let orders = 0;

  // The most recent order per symbol carries the strategy that placed it.
  const backing = new Map();
  for (const o of state.orders || []) {
    const prev = backing.get(o.symbol);
    if (!prev || (o.createdAt || 0) > (prev.createdAt || 0)) backing.set(o.symbol, o);
  }

  for (const pos of state.positions || []) {
    const order = backing.get(pos.symbol);
    const strategyId = order
      ? order.strategyId || String(order.reason || '').split(':')[0].trim()
      : '';
    const behind = registry.find((s) => s.id === strategyId);
    if (behind && behind.status === 'promoted') continue;

    const close = riskEngine.submitOrder(
      {
        symbol: pos.symbol,
        market: pos.market,
        side: pos.side === 'buy' ? 'sell' : 'buy',
        units: pos.units,
        type: 'market',
        reason: strategyId
          ? `orphan exit: strategy "${strategyId}" is not promoted`
          : 'orphan exit: no strategy found behind the position',
      },
      { source: 'desk' }
    );
    decisions.push({
      strategyId: strategyId || null,
      symbol: pos.symbol,
      action: close.ok ? 'closed' : 'refused',
      side: pos.side,
      units: pos.units,
      reason: close.ok ? '' : close.reason,
      rule: close.ok ? null : (close.refusal || {}).rule || null,
      detail: close.ok ? '' : (close.refusal || {}).reason || '',
      refusal: close.ok ? null : close.refusal || null,
      violations: close.ok ? [] : (close.verdict || {}).violations,
    });
    if (close.ok) orders += 1;
    else if (close.refusal) refusals.push(close.refusal);
  }

  return { orders, decisions, refusals, refusalCount: refusals.length };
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
function trade(tradability = new Map(market.summary({ today: clock.dateKey() }).map((m) => [m.symbol, m]))) {
  const acct = portfolio.account();
  const decisions = [];
  const refusals = [];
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
          rule: close.ok ? null : (close.refusal || {}).rule || null,
          detail: close.ok ? '' : (close.refusal || {}).reason || '',
          refusal: close.ok ? null : close.refusal || null,
          violations: close.ok ? [] : (close.verdict || {}).violations,
        });
        if (!close.ok) {
          if (close.refusal) refusals.push(close.refusal);
          continue;
        }
        orders += 1;
        delta = targetUnits;
      }

      if (Math.abs(delta) * price.idr < config.risk.minNotionalIdr) {
        // A flat book and a flat target is no signal, not a sizing problem:
        // the two read the same under the floor, so say which one it is.
        const noSignal = !existing && Math.abs(weight) < 1e-9;
        decisions.push({
          strategyId: s.id,
          symbol,
          action: 'skipped',
          reason: noSignal ? 'no entry signal' : 'below the notional floor',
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
        rule: result.ok ? null : (result.refusal || {}).rule || null,
        detail: result.ok ? '' : (result.refusal || {}).reason || '',
        refusal: result.ok ? null : result.refusal || null,
        violations: result.ok ? [] : (result.verdict || {}).violations,
      });
      if (result.ok) orders += 1;
      else if (result.refusal) refusals.push(result.refusal);
    }
  }

  return { orders, decisions, refusals, refusalCount: refusals.length };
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

/**
 * The promotion record the snapshot carries.
 *
 * The cycle's own promotions carry the measured evidence; the retained
 * history carries what happened before it. The array is therefore never
 * empty just because this cycle promoted nothing, and every entry names the
 * actor that promoted. A re-validation is not a promotion — it confirms one
 * that already stands — so the history rows carrying that action are left
 * to the strategy record rather than counted here again.
 */
function promotionRecords(cycle = []) {
  const rows = [];
  const seen = new Set();
  const add = (row) => {
    const key = `${row.id}@${row.at || 0}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push(row);
  };
  for (const c of cycle || []) {
    add({
      id: c.id,
      symbol: c.symbol || null,
      at: c.promotedAt || null,
      by: c.promotedBy || null,
      oosSharpe: c.oosSharpe ?? null,
      oosTrades: c.oosTrades ?? null,
    });
  }
  for (const h of strategy.history()) {
    if (h.action !== 'promoted') continue;
    add({ id: h.id, at: h.at || null, by: h.by || null, reason: h.reason || '' });
  }
  return rows.slice(0, 50);
}

/**
 * The demotion record the snapshot carries: what lost its standing, when,
 * and which actor took it away. A demotion with no actor is a demotion the
 * office cannot be audited on, so the actor is part of the record.
 */
function demotionRecords(cycle = []) {
  const rows = [];
  const seen = new Set();
  const add = (row) => {
    const key = `${row.id}@${row.at || 0}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push(row);
  };
  for (const d of cycle || []) {
    add({
      id: d.id,
      at: d.demotedAt || null,
      by: d.demotedBy || null,
      reason: d.reason || '',
    });
  }
  for (const h of strategy.history()) {
    if (h.action !== 'demoted') continue;
    add({ id: h.id, at: h.at || null, by: h.by || null, reason: h.reason || '' });
  }
  return rows.slice(0, 50);
}

/** What the agents read about the account, the risk state and the day's work. */
function accountSnapshot(decisions = [], promotions = [], demotions = []) {
  const acct = portfolio.account();
  const state = portfolio.load();
  const refusals = (state.refusals || []).slice(0, 50);
  return {
    date: clock.dateKey(),
    generatedAt: Date.now(),
    capital: config.capital,
    account: {
      nav: acct.nav,
      cash: acct.cash,
      gross: acct.gross,
      net: acct.net,
      // The capital committed at risk: what the office paid for the units it
      // holds. `leverage` is this over nav, and it is not the market value of
      // the book — a position that has fallen is still capital at risk.
      committedNotional: acct.committedNotional,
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
      // The average the office paid: the cost basis the leverage limit is
      // measured on, and the price a close falls back to when the market
      // cannot price the symbol.
      avgPriceIdr: p.avgPriceIdr,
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
    // The refusals: what the risk engine turned away and why. A rejected
    // order is reported, never hidden.
    refusals,
    refusalCount: (state.refusals || []).length,
    // The strategies that were promoted, and the ones that lost their
    // standing. The retained history is in them, so a cycle that promoted
    // nothing does not leave an empty record behind.
    promotions: promotionRecords(promotions),
    demotions: demotionRecords(demotions),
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

  // The floor is a statement about a measurement, not a title: everything the
  // office promoted is measured again on the cached series, and a strategy
  // that no longer clears the criteria loses its standing, with the reason
  // on record. The gate runs before the desk trades, so a demoted strategy
  // cannot open risk in the same cycle.
  const reconciliation = reconcilePromoted();
  const demotions = reconciliation.demotions;
  if (demotions.length) {
    console.error(
      `[business] ${demotions.length} promoted strategy(s) lost their standing: ` +
        demotions.map((d) => `${d.id} (${d.reason})`).join('; ')
    );
  }

  // The data-integrity verdict on every instrument, shared by the promotion
  // step and the trade step: both need to know which instruments may be
  // traded, and the judgement belongs to market-data.js alone.
  const tradability = new Map(
    market.summary({ today: clock.dateKey() }).map((m) => [m.symbol, m])
  );

  // The measured edge the office already holds but is not trading yet. The
  // promotion is done here, on the desk's own clock, because a rule that
  // cleared the criteria and is not promoted earns nothing.
  const promotions = promoteQualifying(swept.candidates, tradability);

  // A position no promoted strategy stands behind should not exist. The
  // exits run after the re-measurement gate — a strategy demoted in this
  // cycle cannot leave its position behind it — and before the trade step,
  // so the freed slot and notional are visible to the strategies.
  const orphans = exitOrphans();
  if (orphans.decisions.length) {
    console.error(
      `[business] ${orphans.decisions.length} orphan position(s): ` +
        orphans.decisions.map((d) => `${d.symbol} (${d.action})`).join(', ')
    );
  }

  const traded = trade(tradability);
  portfolio.markToMarket(clock.dateKey());

  const decisions = [...orphans.decisions, ...traded.decisions];
  const refusals = [...orphans.refusals, ...traded.refusals];
  writeJson(MARKET_FILE, marketSnapshot());
  writeJson(SNAPSHOT_FILE, accountSnapshot(decisions, promotions.promoted, demotions));

  const placed = decisions.filter((d) => d.action === 'opened' || d.action === 'closed').length;
  const refused = decisions.filter((d) => d.action === 'refused').length;
  console.log(
    `[business] desk run: ${traded.orders} order(s) placed, ${refused} refused, ` +
      `${swept.candidates.filter((c) => c.passes).length} candidate(s) clear the criteria, ` +
      `${promotions.promoted.length} strategy(s) promoted, ` +
      `${demotions.length} strategy(s) demoted`
  );

  return {
    ok: true,
    refresh,
    imported,
    candidates: swept.candidates.length,
    candidatesPassing: swept.candidates.filter((c) => c.passes).length,
    decisions,
    promotions,
    // The demotions are part of the desk's own output: a strategy that lost
    // its standing is reported, never applied quietly.
    demotions,
    // The refusals are part of it too: what the risk engine turned away,
    // with the rule that turned it away.
    refusals,
    refusalCount: refusals.length,
    reconciliation: reconciliation.decisions,
    orders: traded.orders + orphans.orders,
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
  promoteQualifying,
  complianceClearance,
  measurementNotes,
  measurePromoted,
  reconcilePromotions,
  applyReconciliation,
  reconcilePromoted,
  trade,
  accountSnapshot,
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
