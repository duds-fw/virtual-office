'use strict';
/**
 * site-paths.js — where this site keeps its root and its state.
 *
 * One site, one book.
 *
 * Every module used to answer "where is the state?" on its own:
 * `AGENCY_STATE_DIR` when the service had set it, and the checkout's own
 * `state/` folder when it had not. The service always had it, so the server
 * read one book. The commands the office runs by hand — the desk, the market
 * refresh, the sweep — never did, so they read another. The office traded in
 * two portfolios at once and reported on one of them: an order the server
 * refused to see, a position the reports could not explain, and a market
 * cache that the two halves of the office had each refreshed separately.
 *
 * The site profile is the authority. It names the state directory; the
 * environment may still point a deployment at state kept elsewhere; and
 * every module asks this file, so there is one answer to give.
 */

const fs = require('fs');
const path = require('path');

const PROFILE_FILE = path.join(__dirname, 'site.json');

/** The site profile, or an empty one when it cannot be read. */
function profile() {
  try {
    const raw = JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8'));
    return raw && typeof raw === 'object' ? raw : {};
  } catch (e) {
    return {};
  }
}

const PROFILE = profile();

/** The tree this site owns: its checkout, its deliverables, its code. */
const ROOT = process.env.AGENCY_ROOT ? path.resolve(process.env.AGENCY_ROOT) : __dirname;

/**
 * The state this site keeps: the board, the books, the market cache, the
 * journal. It sits outside the checkout, so the checkout stays clean and the
 * server may rewrite it on every tick without dirtying the repository.
 */
const STATE = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : path.resolve(PROFILE.stateDir || path.join(__dirname, 'state'));

module.exports = { ROOT, STATE, PROFILE, PROFILE_FILE };
