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
 * The owner principal keeps a second copy of its plaintext at
 * ~/.config/virtual-office/owner.secret (0600) so local automation (the
 * tools, the auth probe) can authenticate without a human pasting it.
 *
 * Where the store and the secret file live is decided by office-paths.js, the
 * office's single owner of those paths: the CLI and the running server read
 * the same store, so a credential provisioned here is the credential the
 * office accepts. Every mutating command prints the store it wrote to.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { CREDENTIALS_FILE, OWNER_SECRET_FILE } = require('../office-paths');
// The credential rule — the digest, the comparison, the store and its
// permissions — lives in one module, so the credential this CLI writes is
// the credential the office accepts.
const credentialStore = require('../credential-store');

const ROOT = path.join(__dirname, '..');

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

/**
 * The store, or an empty one: the CLI is the one surface allowed to start a
 * store that is not there yet. The shape of a store that is there belongs
 * to credential-store.js.
 */
function loadStore() {
  if (!fs.existsSync(CREDENTIALS_FILE)) {
    return { version: 1, createdAt: Date.now(), principals: {} };
  }
  return credentialStore.readStore(CREDENTIALS_FILE);
}

function printSecret(id, secret, what) {
  console.log(`${id} ${what} — the secret is shown once, store it in your password manager now:`);
  console.log(`  secret: ${secret}`);
  console.log(`  token:  ${id}.${secret}`);
  if (id === 'owner') {
    credentialStore.writeOwnerSecretFile(OWNER_SECRET_FILE, secret);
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
    digest: credentialStore.sha256Hex(secret),
    createdAt: now,
    rotatedAt: null,
    revoked: false,
  };
  credentialStore.writeStore(CREDENTIALS_FILE, store);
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
  record.digest = credentialStore.sha256Hex(secret);
  record.rotatedAt = Date.now();
  credentialStore.writeStore(CREDENTIALS_FILE, store);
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
  credentialStore.writeStore(CREDENTIALS_FILE, store);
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
  credentialStore.writeStore(CREDENTIALS_FILE, store);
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
  if (!['list', 'provision', 'rotate', 'revoke', 'unrevoke'].includes(command)) return usage();
  if (command !== 'list' && !validateId(id)) return 1;
  // The permission rule before any command, reads included: a store the
  // office would refuse to accept must not be read by the CLI either.
  try {
    credentialStore.assertPermissions(CREDENTIALS_FILE);
  } catch (e) {
    console.error(e.message);
    return 1;
  }
  if (command === 'list') return cmdList();
  // The store this command writes to. A filesystem path and nothing else:
  // never a secret, never a digest, never a part of a token.
  console.log(`  store: ${CREDENTIALS_FILE}`);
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
