'use strict';
/**
 * office-paths.js — the one place that turns the office's environment into paths.
 *
 * The office has five environment variables that name a file or a directory:
 *
 *   AGENCY_STATE_DIR           the state directory the office keeps its book in
 *   AGENCY_ROOT                the tree this instance owns (its deliverables)
 *   AGENCY_CREDENTIALS_FILE    the credential store
 *   AGENCY_OWNER_SECRET_FILE   the owner's plaintext credential, for automation
 *   AGENCY_REPOSITORIES_FILE   the registry of repositories a deliverable may live in
 *
 * Every one of them used to be read in more than one module, and the modules
 * did not agree: the credential CLI resolved the store as
 * `<office root>/state/credentials.json` while the server resolved it as
 * `<state dir>/credentials.json`. A shell that set only AGENCY_STATE_DIR
 * therefore provisioned a credential the running office never read — a 401
 * ("credential does not match") for a store that was written correctly.
 *
 * This module is the single owner of those rules. It is the only place in the
 * office allowed to turn AGENCY_STATE_DIR, AGENCY_ROOT,
 * AGENCY_CREDENTIALS_FILE, AGENCY_OWNER_SECRET_FILE and
 * AGENCY_REPOSITORIES_FILE into a path; every other module asks here. The
 * rules are:
 *
 *   STATE_DIR          = AGENCY_STATE_DIR ? resolve(AGENCY_STATE_DIR) : <root>/state
 *   OFFICE_ROOT        = AGENCY_ROOT      ? resolve(AGENCY_ROOT)      : <root>
 *   CREDENTIALS_FILE   = AGENCY_CREDENTIALS_FILE ? resolve(...) : <state dir>/credentials.json
 *   OWNER_SECRET_FILE  = AGENCY_OWNER_SECRET_FILE  ? resolve(...)
 *                       : the office itself  -> ~/.config/virtual-office/owner.secret
 *                       : any other instance -> <state dir>/owner.secret
 *   REPOSITORIES_FILE  = AGENCY_REPOSITORIES_FILE ? resolve(...) : <root>/config/repositories.json
 *
 * The repository registry sits with the office's own configuration rather than
 * under OFFICE_ROOT: it names trees the office does not own, so it is not a
 * deliverable and must not travel with the deliverables of a scratch instance.
 *
 * The environment is read once, when this module loads, and the answer is
 * cached: every module that requires it therefore reads the same path, and a
 * module that loads it before the environment is set reads the wrong one.
 * That is why tools/test-state.js deliberately does not require it — a harness
 * has to set AGENCY_STATE_DIR before any office module loads.
 *
 * Out of scope, deliberately: the interoffice scripts (foundry-inbox.js and
 * foundry-outbox.js) are bridges to another office, not part of this one. They
 * keep their own /home/opencode/state default and their own rule.
 */

const os = require('os');
const path = require('path');

/** The office root: the directory this file lives in. */
const ROOT = __dirname;

/** Where the office keeps its state (the board, the journal, the store). */
const STATE_DIR = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : path.join(ROOT, 'state');

/** The tree this instance owns: deliverables, evidence, site profile. */
const OFFICE_ROOT = process.env.AGENCY_ROOT ? path.resolve(process.env.AGENCY_ROOT) : ROOT;

/**
 * Whether this instance is the office itself, or a copy of it.
 *
 * The office keeps its book in `<root>/state` unless it is told otherwise. An
 * instance that was given a state directory of its own is a scratch copy: it
 * keeps its book somewhere else, so it is not the office.
 *
 * The difference decides what the office may do to itself. Work that recurs —
 * the sweep of the office's own checks — belongs to the office alone. A
 * scratch copy that swept the checks would start a harness, and one of those
 * harnesses starts an office, and that office would sweep the checks, and the
 * recursion does not end.
 */
const IS_THE_OFFICE = STATE_DIR === path.join(ROOT, 'state');

/** The credential store: sha256 digests only, 0600 in a 0700 directory. */
const CREDENTIALS_FILE = process.env.AGENCY_CREDENTIALS_FILE
  ? path.resolve(process.env.AGENCY_CREDENTIALS_FILE)
  : path.join(STATE_DIR, 'credentials.json');

/**
 * The owner's plaintext credential, kept for local automation.
 *
 * The office itself keeps it in the home of the user it runs as, so a human
 * — and the tools that run beside the office — can read it without knowing
 * where the office keeps its book.
 *
 * An instance that was given a state directory of its own is not the office
 * (see IS_THE_OFFICE above), so it keeps its own credential beside its own
 * book. It used to write the office's file: every scratch instance that
 * booted on an empty store made a new owner secret and wrote it over the
 * live one, and on 2026-12-07 that locked the owner out of the running
 * office until the old value was restored.
 */
const OWNER_SECRET_FILE = process.env.AGENCY_OWNER_SECRET_FILE
  ? path.resolve(process.env.AGENCY_OWNER_SECRET_FILE)
  : IS_THE_OFFICE
    ? path.join(os.homedir(), '.config', 'virtual-office', 'owner.secret')
    : path.join(STATE_DIR, 'owner.secret');

/**
 * The registry of repositories a deliverable may live in, outside the office
 * root. It maps a repository name to the directory that repository lives in:
 *
 *   { "lims": "/home/lims", "stocks": "/home/stocks/virtual-office" }
 *
 * The registry is configuration, not a deliverable, so it is read from the
 * office's own tree (ROOT), never from the instance's deliverables tree.
 */
const REPOSITORIES_FILE = process.env.AGENCY_REPOSITORIES_FILE
  ? path.resolve(process.env.AGENCY_REPOSITORIES_FILE)
  : path.join(ROOT, 'config', 'repositories.json');

module.exports = {
  ROOT,
  STATE_DIR,
  OFFICE_ROOT,
  CREDENTIALS_FILE,
  OWNER_SECRET_FILE,
  REPOSITORIES_FILE,
  IS_THE_OFFICE,
};
