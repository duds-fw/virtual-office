'use strict';
/**
 * git-run.js — the office runs git, and git must read the tree the office names.
 *
 * Git takes the repository, the work tree and the objects from the
 * environment when the environment names them: `GIT_DIR`, `GIT_WORK_TREE`,
 * `GIT_COMMON_DIR`, `GIT_INDEX_FILE`, `GIT_OBJECT_DIRECTORY`,
 * `GIT_ALTERNATE_OBJECT_DIRECTORIES` and the rest. An office that ran git
 * with its own environment would read whichever repository the environment
 * pointed at, so a check could verify the wrong tree and a verdict could be
 * about another repository entirely — a commit check that accepts a commit
 * the named repository does not hold, a drift verdict about the wrong
 * repository, a "the tree is clean" answer about the wrong tree.
 *
 * This module is the office's one owner of that rule. It drops every `GIT_`
 * variable and runs git with `-C <root>`, so the tree named in the call is
 * the only tree git can read. Every office module that runs git goes through
 * it: `deliverable-ref.js` (the commit check), `service-drift.js` (the drift
 * verdict) and `server.js` (the office's own working tree).
 */

/** The default time a git call may take before it counts as failed. */
const DEFAULT_TIMEOUT_MS = 10000;

const { execFileSync } = require('child_process');

/**
 * The environment git runs in: everything the office has, except the
 * variables that could redirect git to another repository.
 *
 * @returns {Object} the environment for a git call
 */
function gitEnv() {
  const env = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('GIT_')) continue;
    env[key] = value;
  }
  return env;
}

/**
 * Run git in a tree and say what happened.
 *
 * `why` is null when git ran and refused: that is a different thing from git
 * not answering at all, and the two are told apart by the caller.
 *
 * @param {string} root the tree git runs in
 * @param {string[]} args the git arguments
 * @param {number} timeoutMs how long git may take
 * @returns {{ok: true, out: string}|{ok: false, why: string|null}}
 */
function runGit(root, args, timeoutMs = DEFAULT_TIMEOUT_MS) {
  try {
    const out = execFileSync('git', ['-C', root, ...args], {
      encoding: 'utf8',
      timeout: timeoutMs,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: gitEnv(),
    });
    return { ok: true, out: out.trim() };
  } catch (e) {
    if (e.code === 'ENOENT') return { ok: false, why: 'git could not be run on this host' };
    if (e.killed || e.signal) return { ok: false, why: `git did not answer within ${timeoutMs}ms` };
    return { ok: false, why: null };
  }
}

module.exports = {
  runGit,
  gitEnv,
  DEFAULT_TIMEOUT_MS,
};
