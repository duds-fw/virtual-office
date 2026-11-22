'use strict';
/**
 * delivery-log.js — a record of what was delivered, and nothing more.
 *
 * Boundary-safe scaffolding. This module NEVER sends anything externally: no
 * email, no Telegram, no HTTP push and no network call of any kind. It appends
 * one line to a local log file. An actual delivery to a subscriber channel
 * stays behind owner authorization and a separate, authorized component; this
 * file only records that a delivery happened.
 */

const fs = require('fs');
const path = require('path');

const OFFICE_ROOT = process.env.AGENCY_ROOT || path.join(__dirname);
const REPORT_DIR = process.env.AGENCY_REPORT_DIR
  ? path.resolve(process.env.AGENCY_REPORT_DIR)
  : path.join(OFFICE_ROOT, 'docs', 'business-reports');
const DATA_DIR = path.join(REPORT_DIR, 'data');
const LOG_FILE = path.join(DATA_DIR, 'deliveries.log');

/** Record a delivery: timestamp, subscriber reference and content reference only. */
function recordDelivery(entry) {
  if (
    !entry ||
    typeof entry !== 'object' ||
    typeof entry.subscriberRef !== 'string' || !entry.subscriberRef.trim() ||
    typeof entry.contentRef !== 'string' || !entry.contentRef.trim()
  ) {
    return { ok: false, reason: 'invalid_delivery' };
  }
  const row = {
    deliveredAt: new Date().toISOString(),
    subscriberRef: entry.subscriberRef,
    contentRef: entry.contentRef,
  };
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(LOG_FILE, `${JSON.stringify(row)}\n`, 'utf8');
  return { ok: true, entry: row };
}

/** The deliveries on record, in order written. A missing log is an empty log. */
function listDeliveries() {
  if (!fs.existsSync(LOG_FILE)) return [];
  return fs.readFileSync(LOG_FILE, 'utf8')
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch (e) {
        return null;
      }
    })
    .filter(Boolean);
}

module.exports = { DATA_DIR, LOG_FILE, recordDelivery, listDeliveries };
