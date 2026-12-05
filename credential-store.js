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
 *
 * The rule is enforced on the write path as well as on the read path. A
 * writer that leaves a loose directory, or that writes the owner's plaintext
 * to a path somebody else can reach, hands the office's credentials to
 * whoever reads the directory next — and no later check undoes that.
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
  const raw = fs.readFileSync(file, 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    // A parse error quotes the text it choked on, and that text is a digest.
    // Report the kind of failure, never the content of the store.
    throw new Error(`credential file ${file} is not readable JSON (${e.name})`);
  }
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

/**
 * The one writer for anything the office keeps secret: 0600, inside a 0700
 * directory, written through a temporary file only this writer can create and
 * renamed into place.
 *
 * A writer that only *requests* a mode does not have it. `mkdirSync` with a
 * mode leaves an existing directory's own mode alone, and `writeFileSync`
 * with a mode leaves the mode of a file that is already there alone too —
 * so the rule is applied, not asked for.
 */
function writeSecretFile(file, contents) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  let dirStat = null;
  try {
    dirStat = fs.statSync(dir);
  } catch (e) {
    throw new Error(`credential directory ${dir} is not there (${e.code || e.message})`);
  }
  if ((dirStat.mode & 0o777) !== 0o700) {
    // A directory the office cannot tighten is a directory the office must
    // not write a credential into.
    fs.chmodSync(dir, 0o700);
  }
  // A fixed temporary name is a name somebody else can create first, with a
  // mode of their choosing; a random one cannot be aimed at.
  const tmp = path.join(
    dir,
    `.${path.basename(file)}.${crypto.randomBytes(8).toString('hex')}.tmp`
  );
  let fd = null;
  try {
    // 'wx' fails when the name exists: the office never writes into a file
    // it did not create itself.
    fd = fs.openSync(tmp, 'wx', 0o600);
    fs.writeFileSync(fd, contents);
    // Set on the descriptor, so the file is never briefly readable between
    // the write and the mode.
    fs.fchmodSync(fd, 0o600);
    fs.closeSync(fd);
    fd = null;
    fs.renameSync(tmp, file);
  } catch (e) {
    if (fd !== null) {
      try { fs.closeSync(fd); } catch (e2) { /* the write already failed */ }
    }
    // A failed write leaves no copy of the plaintext behind.
    try { fs.unlinkSync(tmp); } catch (e2) { /* there may be nothing to remove */ }
    throw e;
  }
}

/** The one store writer: 0600 in a 0700 directory, written through a temporary file. */
function writeStore(file, store) {
  writeSecretFile(file, JSON.stringify(store, null, 2));
}

/** The one local copy of the owner's plaintext: 0600 in a 0700 directory. */
function writeOwnerSecretFile(file, secret) {
  writeSecretFile(file, secret);
}

/**
 * The one permission rule. The credential file is a full compromise if
 * anybody but the owner can read it, so the directory must be 0700 and the
 * file must not be readable by group or other — and must still be readable by
 * its owner, or the office cannot read its own credential back. A missing
 * file is not a loose file; a missing directory is.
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
  if (fileStat) {
    const mode = fileStat.mode & 0o777;
    if ((mode & 0o077) !== 0) {
      throw new Error(
        `credential file ${file} must not be readable by group or other (found 0${mode.toString(8)}) — ` +
        `run: chmod 600 ${file}`
      );
    }
    if ((mode & 0o400) === 0) {
      throw new Error(
        `credential file ${file} must be readable by its owner (found 0${mode.toString(8)}) — ` +
        `run: chmod 600 ${file}`
      );
    }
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
