'use strict';
/**
 * business-schedule.js — the business's own clocks.
 *
 * The office engine works whatever is on the board. Something has to put the
 * business on that board, tell the owner what happened, and write the weekly
 * report — every day, without the owner asking. This is that something.
 *
 * It has the same shape as the office's own daily watch (daily-watch.js):
 * a marker records what has been done, the work is booked through the
 * ordinary create-and-assign path, and the scheduler never disturbs the
 * workflow it feeds.
 *
 * Three clocks, from business-config.js:
 *
 *   intake    every business day from 06:00 — book the day's standing work
 *   digest    every business day from 07:00 — the owner's daily digest
 *   weekly    Monday from 09:00 — the weekly report, to a file and to the channel
 *
 * The digest is sent only when it was actually delivered. A channel that is
 * not configured yet must not be recorded as done, or the owner would never
 * receive it.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');
const clock = require('./business-clock');
const intake = require('./business-intake');
const report = require('./business-report');
const desk = require('./business-desk');

const STATE_DIR = process.env.AGENCY_STATE_DIR || path.join(__dirname, 'state');
const MARKER_FILE = path.join(STATE_DIR, 'business-schedule.json');

// ------------------------------------------------------------------ marker

function readMarker() {
  if (!fs.existsSync(MARKER_FILE)) return { digest: null, weekly: null };
  try {
    const body = JSON.parse(fs.readFileSync(MARKER_FILE, 'utf8'));
    return {
      digest: typeof body.digest === 'string' ? body.digest : null,
      weekly: typeof body.weekly === 'string' ? body.weekly : null,
    };
  } catch (e) {
    return { digest: null, weekly: null };
  }
}

function writeMarker(body) {
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    const tmp = `${MARKER_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(body, null, 2), 'utf8');
    fs.renameSync(tmp, MARKER_FILE);
  } catch (e) {
    console.error('[business] marker write failed:', e.message);
  }
  return body;
}

// ------------------------------------------------------------------ board

/** The board, in the shape the reports read. */
function boardOf(agency) {
  if (!agency || typeof agency.state !== 'function') return null;
  const board = agency.state();
  if (typeof agency.pendingDecisions === 'function') {
    try {
      board.pendingDecisions = agency.pendingDecisions();
    } catch (e) {
      board.pendingDecisions = [];
    }
  }
  return board;
}

// ------------------------------------------------------------------ clocks

/**
 * Run the trading desk.
 *
 * The desk comes first: it refreshes the market cache, imports the agents'
 * decisions, promotes what has earned it, trades what is promoted, and writes
 * the snapshot the agents read. The standing work is booked afterwards, so
 * every agent starts its day with fresh data and an up-to-date book.
 */
async function ensureDesk({ agency, now = Date.now(), autonomyStopped = false } = {}) {
  if (autonomyStopped) return { ok: true, action: 'skipped', reason: 'autonomy_stopped' };
  try {
    const result = await desk.run({ now });
    return { ok: result.ok !== false, action: 'ran', result };
  } catch (e) {
    console.error('[business] desk failed:', e.message);
    return { ok: false, action: 'skipped', reason: 'error', error: e.message };
  }
}

/**
 * Book the day's standing work.
 *
 * The intake owns its own marker, so this is safe to call often: it books
 * each stream once per day and no more. A stopped office would collect one
 * unworked task per day, so it waits.
 */
function ensureIntake({ agency, now = Date.now(), autonomyStopped = false } = {}) {
  if (!agency) return { ok: false, action: 'skipped', reason: 'no_agency' };
  if (autonomyStopped) return { ok: true, action: 'skipped', reason: 'autonomy_stopped' };
  try {
    const result = intake.run(agency, { now: new Date(now) });
    const booked = (result.results || []).filter((r) => r.action === 'booked');
    if (booked.length) {
      console.log(`[business] booked ${booked.length} standing task(s): ${booked.map((b) => b.stream).join(', ')}`);
    }
    // A stream the office cannot staff is a standing gap, not a quiet one: it
    // is retried every tick, and the owner should see that it is not running.
    const refused = (result.results || []).filter((r) => r.action === 'create_failed');
    if (refused.length) {
      console.error(
        `[business] ${refused.length} standing task(s) could not be booked: ` +
          refused.map((r) => `${r.stream} (${r.reason || 'refused'})`).join(', ')
      );
    }
    return { ok: result.ok !== false, action: booked.length ? 'booked' : 'nothing_due', results: result.results };
  } catch (e) {
    console.error('[business] intake failed:', e.message);
    return { ok: false, action: 'skipped', reason: 'error', error: e.message };
  }
}

/**
 * Send the owner's daily digest.
 *
 * The marker moves only when the message was delivered. A digest that failed
 * to send is retried on the next tick, because the owner asked to be told
 * every day and a silently dropped day is a silent day.
 */
async function ensureDigest({ agency, client, now = Date.now() } = {}) {
  const date = clock.dateKey(now);
  if (!clock.isBusinessDay(now)) return { ok: true, action: 'skipped', reason: 'not_a_business_day' };
  if (clock.hourOf(now) < config.cadence.digestHour) {
    return { ok: true, action: 'skipped', reason: 'too_early' };
  }
  const marker = readMarker();
  if (marker.digest === date) return { ok: true, action: 'skipped', reason: 'already_sent' };
  if (!client || typeof client.send !== 'function') {
    return { ok: false, action: 'skipped', reason: 'no_client' };
  }
  const digest = report.dailyDigest(boardOf(agency));
  const sent = await client.send(digest.text, { parse_mode: 'HTML' });
  if (!sent || !sent.ok) {
    console.error('[business] digest not delivered:', sent && sent.error);
    return { ok: false, action: 'skipped', reason: 'not_delivered', error: sent && sent.error };
  }
  marker.digest = date;
  writeMarker(marker);
  console.log(`[business] daily digest sent for ${date}`);
  return { ok: true, action: 'sent', date, messageID: sent.messageID };
}

/**
 * Write the weekly report and send its summary to the owner.
 *
 * The file is written every week whether or not the channel is reachable: the
 * report is the record, and the channel is only one way to read it.
 */
async function ensureWeekly({ agency, client, now = Date.now() } = {}) {
  const week = clock.weekKey(now);
  if (clock.weekdayOf(now) !== config.cadence.weeklyWeekday) {
    return { ok: true, action: 'skipped', reason: 'not_today' };
  }
  if (clock.hourOf(now) < config.cadence.weeklyHour) {
    return { ok: true, action: 'skipped', reason: 'too_early' };
  }
  const marker = readMarker();
  if (marker.weekly === week) return { ok: true, action: 'skipped', reason: 'already_sent' };
  const written = report.weeklyReport(boardOf(agency));
  let delivered = false;
  if (client && typeof client.send === 'function') {
    const summary = report.weeklyDigest(boardOf(agency));
    const sent = await client.send(summary.text, { parse_mode: 'HTML' });
    delivered = Boolean(sent && sent.ok);
    if (!delivered) console.error('[business] weekly summary not delivered:', sent && sent.error);
  }
  marker.weekly = week;
  writeMarker(marker);
  console.log(`[business] weekly report for ${week} written: ${written.file}`);
  return { ok: true, action: 'sent', week, file: written.file, delivered };
}

/**
 * Run the business clocks once.
 *
 * Every clock is independent: one failing does not stop the others, because
 * a broken weekly report must not cost the owner the daily digest.
 */
async function tick({ agency, client, now = Date.now(), autonomyStopped = false } = {}) {
  const results = {};
  results.desk = await ensureDesk({ agency, now, autonomyStopped });
  results.intake = ensureIntake({ agency, now, autonomyStopped });
  try {
    results.digest = await ensureDigest({ agency, client, now });
  } catch (e) {
    console.error('[business] digest failed:', e.message);
    results.digest = { ok: false, action: 'skipped', reason: 'error', error: e.message };
  }
  try {
    results.weekly = await ensureWeekly({ agency, client, now });
  } catch (e) {
    console.error('[business] weekly failed:', e.message);
    results.weekly = { ok: false, action: 'skipped', reason: 'error', error: e.message };
  }
  return results;
}

/**
 * Run the business clocks on a timer.
 *
 * The check is cheap and idempotent, so a frequent poll costs nothing and a
 * missed window is still caught on the next tick.
 */
function startBusinessSchedule({
  agency,
  client,
  intervalMs = 10 * 60 * 1000,
  autonomyStopped = () => false,
} = {}) {
  const run = () => {
    tick({ agency, client, autonomyStopped: autonomyStopped() }).catch((e) =>
      console.error('[business] schedule tick failed:', e.message)
    );
  };
  run();
  const timer = setInterval(run, intervalMs);
  if (timer.unref) timer.unref();
  console.log(
    `[business] business clocks: every ${Math.round(intervalMs / 60000)}min · intake ${config.cadence.intakeHour}:00 · digest ${config.cadence.digestHour}:00 · weekly ${config.cadence.weeklyHour}:00`
  );
  return () => clearInterval(timer);
}

module.exports = {
  MARKER_FILE,
  readMarker,
  writeMarker,
  boardOf,
  ensureDesk,
  ensureIntake,
  ensureDigest,
  ensureWeekly,
  tick,
  startBusinessSchedule,
};
