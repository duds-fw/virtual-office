'use strict';
/**
 * deliverable-ref.js — whether a deliverable's reference points at anything.
 *
 * A deliverable names what a task produced, and its `ref` says where to find
 * it. The office accepted refs naming files nobody had ever written
 * (`docs/token_watch.md`, `docs/task_5coxrc.md`), so a task could close on a
 * claim nobody could check. This module is the one place that decides what a
 * ref may be, and every route that writes or accepts a deliverable asks it.
 *
 * The rule, in three cases: no ref at all claims nothing and is allowed; a
 * commit SHA is the office's existing rule for kind `code` and is never
 * resolved as a path; anything else is a relative path under the office root
 * that must resolve to an existing regular file. Everything else is refused
 * with `unresolved_deliverable_ref`.
 *
 * The office root comes from office-paths.js, its single owner: this module
 * never reads the environment, so every route resolves a ref against the same
 * tree the office serves.
 */

const fs = require('fs');
const path = require('path');

const { OFFICE_ROOT } = require('./office-paths');

/** A commit SHA names a commit, not a path in the office tree. */
const SHA_RE = /^[0-9a-f]{7,40}$/i;

/** The reason every refusal carries. */
const REASON = 'unresolved_deliverable_ref';

/** True when `target` is `root` or lives inside it. */
function within(root, target) {
  const rel = path.relative(root, target);
  if (rel === '') return true;
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`);
}

/** The refusal shape every route returns unchanged. */
function refuse(message) {
  return { ok: false, reason: REASON, errors: [message] };
}

/**
 * Resolve one deliverable reference against the office root.
 *
 * @param {string} ref the reference as the deliverable carries it
 * @returns {{ok: true}|{ok: false, reason: string, errors: string[]}}
 */
function resolveRef(ref) {
  const value = typeof ref === 'string' ? ref.trim() : '';
  // A missing reference claims nothing, so there is nothing to check.
  if (!value) return { ok: true };
  // A commit SHA is the office's code rule, and a commit is not a path.
  if (SHA_RE.test(value)) return { ok: true };
  // A path outside the office root is not this office's deliverable.
  if (path.isAbsolute(value)) {
    return refuse(`the deliverable ref "${value}" is an absolute path, and a deliverable is named by a path relative to the office root`);
  }
  const target = path.resolve(OFFICE_ROOT, value);
  if (!within(OFFICE_ROOT, target)) {
    return refuse(`the deliverable ref "${value}" resolves outside the office root`);
  }
  let stat;
  try {
    stat = fs.statSync(target);
  } catch (e) {
    return refuse(`the deliverable ref "${value}" names no file in the office root`);
  }
  if (stat.isDirectory()) {
    return refuse(`the deliverable ref "${value}" names a directory, not a deliverable file`);
  }
  if (!stat.isFile()) {
    return refuse(`the deliverable ref "${value}" is not a regular file`);
  }
  // A symlink resolves to the file it points at, so that file is the one that
  // has to live inside the office root.
  try {
    const realRoot = fs.realpathSync(OFFICE_ROOT);
    if (!within(realRoot, fs.realpathSync(target))) {
      return refuse(`the deliverable ref "${value}" resolves outside the office root`);
    }
  } catch (e) {
    return refuse(`the deliverable ref "${value}" could not be resolved in the office root`);
  }
  return { ok: true };
}

module.exports = {
  resolveRef,
  REASON,
  SHA_RE,
};
