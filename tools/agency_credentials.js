#!/usr/bin/env node
'use strict';
/**
 * agency_credentials.js — the only provisioning surface for API credentials.
 *
 *   node tools/agency_credentials.js list
 *   node tools/agency_credentials.js provision <id>
 *   node tools/agency_credentials.js rotate <id>
 *   node tools/agency_credentials.js revoke <id>
 *   node tools/agency_credentials.js unrevoke <id>
 *
 * The store is the same file the office reads (state/credentials.json, 0600
 * inside a 0700 directory; AGENCY_CREDENTIALS_FILE overrides the path). Only
 * the sha256 digest of a secret is ever stored — the plaintext is printed once
 * and never written to the store. `list` never prints a digest.
 *
 * The owner principal keeps a second copy of its plaintext beside the store
 * it belongs to (<state dir>/owner.secret, 0600; AGENCY_OWNER_SECRET_FILE
 * overrides the path) so local automation (the tools, the auth probe) can
 * authenticate without a human pasting it. The default follows the instance:
 * a scratch instance that makes its own store must never write the file the
 * running office reads, nor the home file of the other office on this host.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { ROOT, STATE: STATE_DIR } = require(path.join(__dirname, '..', 'site-paths'));
const CREDENTIALS_FILE = process.env.AGENCY_CREDENTIALS_FILE
  ? path.resolve(process.env.AGENCY_CREDENTIALS_FILE)
  : path.join(STATE_DIR, 'credentials.json');
const OWNER_SECRET_FILE = process.env.AGENCY_OWNER_SECRET_FILE
  ? path.resolve(process.env.AGENCY_OWNER_SECRET_FILE)
  : path.join(STATE_DIR, 'owner.secret');

function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest('hex');
}

/** The roster ids, read from the one roster in the office (agency.js). */
function rosterIds() {
  try {
    const agency = require(path.join(ROOT, 'agency.js'));
    return new Set((agency.ROSTER || []).map((m) => m.id));
  } catch (e) {
    return null; // roster unavailable: fall back to a syntax check only
  }
}

function fmtTime(ms) {
  if (!ms) return '-';
  try {
    return new Date(Number(ms)).toISOString().replace('T', ' ').slice(0, 19);
  } catch (e) {
    return '-';
  }
}

function checkPermissions() {
  const dir = path.dirname(CREDENTIALS_FILE);
  const dirStat = fs.statSync(dir);
  if ((dirStat.mode & 0o777) !== 0o700) {
    throw new Error(
      `credential directory ${dir} must be mode 0700 (found 0${(dirStat.mode & 0o777).toString(8)}) — ` +
      `run: chmod 700 ${dir}`
    );
  }
  if (fs.existsSync(CREDENTIALS_FILE)) {
    const st = fs.statSync(CREDENTIALS_FILE);
    if ((st.mode & 0o077) !== 0) {
      throw new Error(
        `credential file ${CREDENTIALS_FILE} must be mode 0600 (found 0${(st.mode & 0o777).toString(8)}) — ` +
        `run: chmod 600 ${CREDENTIALS_FILE}`
      );
    }
  }
}

function loadStore() {
  if (!fs.existsSync(CREDENTIALS_FILE)) {
    return { version: 1, createdAt: Date.now(), principals: {} };
  }
  const parsed = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || !parsed.principals || typeof parsed.principals !== 'object') {
    throw new Error(`${CREDENTIALS_FILE} has no principals object`);
  }
  return parsed;
}

function saveStore(store) {
  const dir = path.dirname(CREDENTIALS_FILE);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = `${CREDENTIALS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, CREDENTIALS_FILE);
}

function writeOwnerSecretFile(secret) {
  const dir = path.dirname(OWNER_SECRET_FILE);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(dir, 0o700); } catch (e) { /* best effort */ }
  const tmp = `${OWNER_SECRET_FILE}.tmp`;
  fs.writeFileSync(tmp, secret, { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, OWNER_SECRET_FILE);
}

function printSecret(id, secret, what) {
  console.log(`${id} ${what} — the secret is shown once, store it in your password manager now:`);
  console.log(`  secret: ${secret}`);
  console.log(`  token:  ${id}.${secret}`);
  if (id === 'owner') {
    writeOwnerSecretFile(secret);
    console.log(`  a local copy for automation was written to ${OWNER_SECRET_FILE} (0600)`);
  }
}

function validateId(id) {
  if (!id || !/^[a-z0-9_]{1,32}$/.test(id)) {
    console.error('a principal id is required (lower case letters, digits, _)');
    return false;
  }
  const ids = rosterIds();
  if (ids && !ids.has(id) && id !== 'owner') {
    console.error(`unknown principal: ${id} — known ids: ${[...ids].sort().join(', ')}, owner`);
    return false;
  }
  return true;
}

function cmdList() {
  const store = loadStore();
  const ids = Object.keys(store.principals).sort();
  if (!ids.length) {
    console.log('no principals provisioned');
    return 0;
  }
  console.log('id                          created                 rotated                 revoked');
  for (const id of ids) {
    const p = store.principals[id] || {};
    console.log(
      `${id.padEnd(28)} ${fmtTime(p.createdAt).padEnd(22)} ${fmtTime(p.rotatedAt).padEnd(22)} ${p.revoked ? 'yes' : 'no'}`
    );
  }
  return 0;
}

function cmdProvision(id) {
  const store = loadStore();
  if (store.principals[id]) {
    console.error(`${id} is already provisioned — use: node tools/agency_credentials.js rotate ${id}`);
    return 1;
  }
  const secret = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  store.principals[id] = {
    kind: id === 'owner' ? 'owner' : 'agent',
    label: id === 'owner' ? 'Owner console + client channel' : 'Roster agent',
    digest: sha256Hex(secret),
    createdAt: now,
    rotatedAt: null,
    revoked: false,
  };
  saveStore(store);
  printSecret(id, secret, 'provisioned');
  return 0;
}

function cmdRotate(id) {
  const store = loadStore();
  const record = store.principals[id];
  if (!record) {
    console.error(`unknown principal: ${id}`);
    return 1;
  }
  const secret = crypto.randomBytes(32).toString('hex');
  // One digest per principal: the old secret dies the moment this is written.
  record.digest = sha256Hex(secret);
  record.rotatedAt = Date.now();
  saveStore(store);
  printSecret(id, secret, 'rotated');
  if (record.revoked) console.log(`note: ${id} is revoked — run "unrevoke ${id}" before the new token works`);
  return 0;
}

function cmdRevoke(id) {
  const store = loadStore();
  const record = store.principals[id];
  if (!record) {
    console.error(`unknown principal: ${id}`);
    return 1;
  }
  record.revoked = true;
  record.revokedAt = Date.now();
  saveStore(store);
  console.log(`${id} revoked — every token for this principal is refused from the next request`);
  return 0;
}

function cmdUnrevoke(id) {
  const store = loadStore();
  const record = store.principals[id];
  if (!record) {
    console.error(`unknown principal: ${id}`);
    return 1;
  }
  record.revoked = false;
  // revokedAt stays in the record: the audit trail keeps the death date.
  saveStore(store);
  console.log(`${id} unrevoked`);
  return 0;
}

function usage() {
  console.log('usage: node tools/agency_credentials.js list|provision <id>|rotate <id>|revoke <id>|unrevoke <id>');
  return 2;
}

function main() {
  const [command, id] = process.argv.slice(2);
  if (!command) return usage();
  if (command === 'list') return cmdList();
  if (!['provision', 'rotate', 'revoke', 'unrevoke'].includes(command)) return usage();
  if (!validateId(id)) return 1;
  try {
    checkPermissions();
  } catch (e) {
    console.error(e.message);
    return 1;
  }
  try {
    if (command === 'provision') return cmdProvision(id);
    if (command === 'rotate') return cmdRotate(id);
    if (command === 'revoke') return cmdRevoke(id);
    return cmdUnrevoke(id);
  } catch (e) {
    console.error(e.message);
    return 1;
  }
}

process.exit(main());
