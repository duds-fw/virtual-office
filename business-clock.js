'use strict';
/**
 * business-clock.js — the office's business clock.
 *
 * The business runs on the office's own working day: Jakarta. The host's
 * clock may be anything, and a business day that begins at 06:00 UTC is the
 * wrong business day — at that hour in Jakarta it is already the afternoon.
 *
 * Every date the business books work, sends a digest or writes a report is
 * read through here, so one clock governs the whole business. The office's
 * own channel already reads the owner's timezone the same way (client.js
 * `ownerHour`); this is that idea, made explicit and shared.
 */

const config = require('./business-config');

/** The timezone the business runs on. */
const TZ = config.cadence.timezone || 'Asia/Jakarta';

const PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/**
 * The office's wall clock at a moment in time.
 *
 * `hour` is 0..23 even at midnight: Intl may report hour 24 for 00:00 in
 * some locales, and a report that fired twice at midnight would be a defect.
 */
function parts(ts = Date.now()) {
  const raw = {};
  for (const p of PARTS.formatToParts(new Date(ts))) {
    if (p.type !== 'literal') raw[p.type] = p.value;
  }
  const year = Number(raw.year);
  const month = Number(raw.month);
  const day = Number(raw.day);
  return {
    date: `${raw.year}-${raw.month}-${raw.day}`,
    hour: Number(raw.hour) % 24,
    minute: Number(raw.minute),
    // The day of the week, taken from the calendar date rather than from the
    // clock, so it never shifts with the hour.
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}

/** The office's date, as YYYY-MM-DD. */
function dateKey(ts = Date.now()) {
  return parts(ts).date;
}

/** The office's hour of the day, 0..23. */
function hourOf(ts = Date.now()) {
  return parts(ts).hour;
}

/** The office's day of the week, 0 = Sunday. */
function weekdayOf(ts = Date.now()) {
  return parts(ts).weekday;
}

/** Is this a business day the office works? */
function isBusinessDay(ts = Date.now()) {
  return config.cadence.businessDays.includes(weekdayOf(ts));
}

/**
 * The ISO week the office's date falls in, as YYYY-Www.
 *
 * The week starts on Monday and the year of the week is the year of its
 * Thursday, which is what makes an ISO week comparable across a year
 * boundary.
 */
function weekKey(ts = Date.now()) {
  const [y, m, d] = dateKey(ts).split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

module.exports = {
  TZ,
  parts,
  dateKey,
  hourOf,
  weekdayOf,
  isBusinessDay,
  weekKey,
};
