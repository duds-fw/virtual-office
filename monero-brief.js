'use strict';
/**
 * monero-brief.js — the daily Monero research brief, written once per business day.
 *
 * The brief is built from the XMR/USD series the office already caches through
 * market-data.js (the keyless Kraken feed configured under markets.xmr). It has
 * named sections: price, flow, price alert, research notes, delivery and
 * disclosure. Numbers that are not on record are marked unavailable, never
 * estimated or carried over from yesterday.
 *
 * The generator makes no provider call, holds no wallet key and sends nothing.
 * "Delivery" means one local record per confirmed subscriber through
 * delivery-log.js, which never contacts a channel. The subscriber list itself
 * stays fail-closed: this module only reads it through subscriber-registry.js
 * and can neither add an entry nor confirm a payment.
 *
 * Idempotency: the brief file for the office's business date is the commit mark.
 * A second run on the same date writes nothing and records no extra deliveries.
 */

const fs = require('fs');
const path = require('path');

const config = require('./business-config');
const clock = require('./business-clock');
const market = require('./market-data');
const reports = require('./business-report');
const subscribers = require('./subscriber-registry');
const deliveryLog = require('./delivery-log');

const REPORT_DIR = reports.REPORT_DIR;
const MARKER_FILE = path.join(deliveryLog.DATA_DIR, 'monero-brief.json');
const SYMBOL = 'XMRUSD';
const LOOKBACK = 7;

function briefPathFor(date) {
  return path.join(REPORT_DIR, `monero-brief-${date}.md`);
}

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function usd(v) {
  const n = num(v);
  return n === null
    ? 'unavailable'
    : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function amount(v) {
  const n = num(v);
  return n === null ? 'unavailable' : n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function changePct(current, previous) {
  const c = num(current);
  const p = num(previous);
  if (c === null || p === null || p === 0) return 'unavailable';
  const pct = (c / p - 1) * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
}

function readMarker() {
  try {
    if (!fs.existsSync(MARKER_FILE)) return { lastDate: null };
    const parsed = JSON.parse(fs.readFileSync(MARKER_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : { lastDate: null };
  } catch (e) {
    return { lastDate: null };
  }
}

function writeMarker(marker) {
  fs.mkdirSync(path.dirname(MARKER_FILE), { recursive: true });
  const tmp = `${MARKER_FILE}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(marker, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, MARKER_FILE);
}

function writeAtomically(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file);
}

/** The cached XMR/USD daily bars, most recent last. No provider call here. */
function barsForBrief() {
  const bars = market.series(SYMBOL);
  if (!Array.isArray(bars)) return [];
  return bars.filter((b) => b && b.t).slice(-LOOKBACK);
}

/** The named-section brief for one office business date. */
function buildBrief(date, now = Date.now()) {
  const bars = barsForBrief();
  const last = bars.length ? bars[bars.length - 1] : null;
  const prev = bars.length > 1 ? bars[bars.length - 2] : null;
  const threshold = num(config.markets.xmr && config.markets.xmr.ownerAlertPriceUsd);
  const canAlert = Boolean(last && prev && threshold !== null);
  const crossed = canAlert ? market.crossThreshold(last.c, threshold, prev.c) : false;
  const volumes = bars.map((b) => num(b.v)).filter((v) => v !== null);
  const avgVolume = volumes.length
    ? volumes.reduce((sum, v) => sum + v, 0) / volumes.length
    : null;
  const highs = bars.map((b) => num(b.h)).filter((v) => v !== null);
  const lows = bars.map((b) => num(b.l)).filter((v) => v !== null);
  const p = clock.parts(now);
  const writtenAt = `${p.date} ${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')} ${clock.TZ}`;

  const lines = [];
  lines.push(`# Daily Monero brief — ${date}`);
  lines.push('');
  lines.push(`Written ${writtenAt} from the office's cached XMR/USD feed. Simulated research, not investment advice.`);
  lines.push('');

  lines.push('## Price');
  lines.push(`- XMR/USD close: ${usd(last && last.c)}${last ? ` (session ${last.t})` : ''}.`);
  lines.push(`- Previous close: ${usd(prev && prev.c)}; session change: ${changePct(last && last.c, prev && prev.c)}.`);
  if (highs.length && lows.length) {
    lines.push(`- Session high / low across the last ${bars.length} sessions: ${usd(Math.max(...highs))} / ${usd(Math.min(...lows))}.`);
  } else {
    lines.push(`- Range across the last ${bars.length} sessions: unavailable.`);
  }
  lines.push('');

  lines.push('## Flow');
  lines.push(`- Last session volume: ${amount(last && last.v)} XMR.`);
  lines.push(`- ${LOOKBACK}-session average volume: ${amount(avgVolume)} XMR; latest against average: ${changePct(last && last.v, avgVolume)}.`);
  lines.push('- Volume is read from the same daily XMR/USD candles. No venue-by-venue flow is inferred.');
  lines.push('');

  lines.push('## Price alert');
  lines.push(`- Owner alert level: ${usd(threshold)} (config.markets.xmr.ownerAlertPriceUsd — an alert level, not a trade trigger).`);
  lines.push(`- Last close crossed the level on this session: ${canAlert ? (crossed ? 'yes' : 'no') : 'not evaluated — not enough closes on record'}.`);
  lines.push('- An alert is a notice only. No order follows, and the trading desk stays simulated.');
  lines.push('');

  lines.push('## Research notes');
  lines.push('- Source: keyless Kraken XMR/USD daily OHLC through market-data.js, read from the office cache; this generator makes no provider call.');
  if (bars.length) {
    lines.push(`- ${bars.length} daily bar(s) available. Figures are reported as recorded; no value is estimated or carried forward.`);
  } else {
    lines.push('- No cached bars are available. The figures above are marked unavailable rather than guessed.');
  }
  lines.push('- Exchange and venue notes are limited to the configured feed; the office makes no claim about venues it cannot read.');
  lines.push('');

  lines.push('## Delivery');
  lines.push('- Recorded locally for each confirmed subscriber through delivery-log.js. No email, push, payment or external publication is performed.');
  lines.push('');

  lines.push('## Disclosure');
  lines.push('Simulated research, not investment advice. The office is not a licensed broker, investment adviser or fund manager. Its trading book uses simulated capital, with no live broker. Subscription payments go directly to the owner\'s Monero receive address; the office holds no key, no custody and no client funds.');
  lines.push('');

  return lines.join('\n');
}

/** One local delivery record per registered subscriber; no channel is contacted. */
function recordDeliveries(contentRef) {
  const entries = subscribers.list();
  let deliveryCount = 0;
  const failures = [];
  for (const entry of entries) {
    const ref = entry && typeof entry.subscriberRef === 'string'
      ? entry.subscriberRef.trim()
      : '';
    if (!ref) continue;
    const result = deliveryLog.recordDelivery({ subscriberRef: ref, contentRef });
    if (result.ok) deliveryCount += 1;
    else failures.push({ subscriberRef: ref, reason: result.reason });
  }
  return { subscriberCount: entries.length, deliveryCount, failures };
}

/** Delivery records on the log for one day's brief. */
function deliveryCountFor(date) {
  const contentRef = path.basename(briefPathFor(date));
  return deliveryLog.listDeliveries().filter((d) => d.contentRef === contentRef).length;
}

/**
 * Write today's brief if it is not written yet, then record its deliveries.
 * Never throws to its caller: a failed brief is a reported result, not a crash.
 */
function ensureDailyMoneroBrief({ now = Date.now() } = {}) {
  const date = clock.dateKey(now);
  if (!clock.isBusinessDay(now)) {
    return { ok: true, action: 'skipped', reason: 'not_business_day', date };
  }

  const file = briefPathFor(date);
  const marker = readMarker();
  if (marker.lastDate === date || fs.existsSync(file)) {
    return {
      ok: true,
      action: 'skipped',
      reason: fs.existsSync(file) ? 'brief_exists' : 'already_ran_today',
      date,
      file,
      deliveryCount: Number(marker.deliveryCount) || 0,
    };
  }

  try {
    const markdown = buildBrief(date, now);
    writeAtomically(file, markdown);
    const contentRef = path.basename(file);
    const delivery = recordDeliveries(contentRef);
    writeMarker({
      lastDate: date,
      briefFile: contentRef,
      subscriberCount: delivery.subscriberCount,
      deliveryCount: delivery.deliveryCount,
      failedCount: delivery.failures.length,
      generatedAt: new Date(now).toISOString(),
    });
    return {
      ok: true,
      action: 'created',
      reason: 'written',
      date,
      file,
      subscriberCount: delivery.subscriberCount,
      deliveryCount: delivery.deliveryCount,
      failures: delivery.failures,
    };
  } catch (e) {
    return { ok: false, action: 'skipped', reason: 'error', error: e.message, date };
  }
}

module.exports = {
  REPORT_DIR,
  MARKER_FILE,
  SYMBOL,
  LOOKBACK,
  briefPathFor,
  buildBrief,
  recordDeliveries,
  deliveryCountFor,
  ensureDailyMoneroBrief,
};

// ------------------------------------------------------------------ CLI
if (require.main === module) {
  const r = ensureDailyMoneroBrief();
  if (!r.ok) {
    console.error(`[monero-brief] failed (${r.reason})${r.error ? `: ${r.error}` : ''}`);
    process.exitCode = 1;
  } else if (r.action === 'created') {
    console.log(`[monero-brief] ${r.date}: ${r.file} — ${r.deliveryCount} delivery record(s)`);
  } else {
    console.log(`[monero-brief] ${r.date}: skipped (${r.reason})`);
  }
}
