'use strict';
/**
 * credential-store.js — the one owner of the office's credential rule.
 *
 * The credential store (state/credentials.json, 0600 inside a 0700 directory)
 * holds one sha256 digest per principal. The plaintext is shown once and
 * never written to the store.
 *
 * Two surfaces write that store — the provisioning CLI
 * (tools/agency_credentials.js) and the office itself (server.js) — and the
 * office authenticates against it. Each surface used to keep its own copy of
 * the rule: the digest spelling, the comparison, the store reader and writer,
 * the permission rule and the owner's local plaintext copy. They agreed
 * because the copies were identical, not because anything tied them
 * together, and no check spanned them: the CLI's checks proved where the file
 * went, the office's checks proved that a bad secret is refused, and nothing
 * proved that the credential the CLI writes is the credential the office
 * accepts.
 *
 * This module owns that rule once. Where the store and the owner's secret
 * file live is not its business: office-paths.js owns those paths, and every
 * function here takes its file as an argument.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/** The one spelling of the digest rule: sha256 of the secret, hex. */
function sha256Hex(secret) {
  return crypto.createHash('sha256').update(String(secret), 'utf8').digest('hex');
}

/** The one shape test for a stored digest: sixty-four hex characters. */
function isDigestShape(value) {
  return typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value);
}

/**
 * The one spelling of the comparison: constant time, and never a throw.
 * A malformed digest is not a match.
 */
function digestMatches(storedHex, presentedSecret) {
  if (!isDigestShape(storedHex)) return false;
  const given = crypto.createHash('sha256').update(String(presentedSecret), 'utf8').digest();
  const stored = Buffer.from(storedHex, 'hex');
  // Length first: timingSafeEqual throws on a length mismatch and must never
  // throw into the request path.
  if (given.length !== stored.length) return false;
  return crypto.timingSafeEqual(given, stored);
}

/** The one store reader: the file must exist and must carry a principals object. */
function readStore(file) {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.principals ||
    typeof parsed.principals !== 'object' ||
    Array.isArray(parsed.principals)
  ) {
    throw new Error(`credential file ${file} has no principals object`);
  }
  return parsed;
}

/** The one store writer: 0600 in a 0700 directory, written through a temporary file. */
function writeStore(file, store) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, file);
}

/** The one local copy of the owner's plaintext: 0600 in a 0700 directory. */
function writeOwnerSecretFile(file, secret) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(dir, 0o700); } catch (e) { /* best effort */ }
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, secret, { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, file);
}

/**
 * The one permission rule. The credential file is a full compromise if
 * anybody but the owner can read it, so the directory must be 0700 and the
 * file 0600. A missing file is not a loose file; a missing directory is.
 */
function assertPermissions(file) {
  const dir = path.dirname(file);
  let dirStat;
  try {
    dirStat = fs.statSync(dir);
  } catch (e) {
    throw new Error(`credential directory ${dir} is not there (${e.code || e.message})`);
  }
  if ((dirStat.mode & 0o777) !== 0o700) {
    throw new Error(
      `credential directory ${dir} must be mode 0700 (found 0${(dirStat.mode & 0o777).toString(8)}) — ` +
      `run: chmod 700 ${dir}`
    );
  }
  let fileStat = null;
  try {
    fileStat = fs.statSync(file);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  if (fileStat && (fileStat.mode & 0o077) !== 0) {
    throw new Error(
      `credential file ${file} must be mode 0600 (found 0${(fileStat.mode & 0o777).toString(8)}) — ` +
      `run: chmod 600 ${file}`
    );
  }
}

module.exports = {
  sha256Hex,
  isDigestShape,
  digestMatches,
  readStore,
  writeStore,
  writeOwnerSecretFile,
  assertPermissions,
};
