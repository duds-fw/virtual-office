'use strict';
/**
 * memory-store.js — three scoped memory tiers for the unified office ecosystem.
 *
 * 1. Employee private:  state/memory/<office>/employee/<empId>.json
 * 2. Office shared:     state/memory/<office>/shared.json
 * 3. Cross-office:      state/memory/shared/<projectId>.json  (explicit only)
 *
 * Access is enforced here, not by callers. Private memory never leaks across
 * offices; cross-office memory is only readable by listed participants.
 */
const fs = require('fs');
const path = require('path');
const ctx = require('./office-context');

function base() { return path.join(ctx.STATE_DIR, 'memory'); }
function officeDir(officeId) { return path.join(base(), officeId || ctx.OFFICE_ID); }
function empFile(officeId, empId) { return path.join(officeDir(officeId), 'employee', `${empId}.json`); }
function officeFile(officeId) { return path.join(officeDir(officeId), 'shared.json'); }
function crossFile(projectId) { return path.join(base(), 'shared', `${projectId}.json`); }

function ensureDir(p) { fs.mkdirSync(path.dirname(p), { recursive: true }); }

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; }
}
function writeJson(file, value) {
  ensureDir(file);
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

const OWNER = 'owner';

function isOwner(requester, officeId) { return requester && requester.employeeId === OWNER && (!officeId || requester.officeId === officeId); }

// ---- Employee private ----
function readEmployeePrivate(officeId, empId, requester) {
  if (!requester) return null;
  if (isOwner(requester, officeId)) return readJson(empFile(officeId, empId));
  if (requester.officeId !== officeId || requester.employeeId !== empId) return null;
  return readJson(empFile(officeId, empId));
}
function writeEmployeePrivate(officeId, empId, requester, value) {
  if (!requester) return false;
  if (!isOwner(requester, officeId) && (requester.officeId !== officeId || requester.employeeId !== empId)) return false;
  writeJson(empFile(officeId, empId), value);
  return true;
}

// ---- Office shared ----
function readOfficeShared(officeId, requester) {
  if (!requester) return null;
  if (isOwner(requester, officeId)) return readJson(officeFile(officeId));
  if (requester.officeId === officeId) return readJson(officeFile(officeId));
  // cross-office: only if a shared project lists this office as participant
  return null;
}
function writeOfficeShared(officeId, requester, value) {
  if (!requester) return false;
  if (!isOwner(requester, officeId) && requester.officeId !== officeId) return false;
  writeJson(officeFile(officeId), value);
  return true;
}

// ---- Cross-office shared ----
function readCrossShared(projectId, requester) {
  if (!requester) return null;
  const rec = readJson(crossFile(projectId));
  if (!rec) return null;
  const participants = Array.isArray(rec.participants) ? rec.participants : [];
  if (participants.includes(requester.officeId)) return rec;
  return null;
}
function writeCrossShared(projectId, requester, value) {
  if (!requester) return false;
  const rec = readJson(crossFile(projectId));
  const isNew = !rec;
  const participants = (rec && Array.isArray(rec.participants)) ? rec.participants : [];
  if (!isNew && !isOwner(requester, requester.officeId) && !participants.includes(requester.officeId)) return false;
  const merged = Object.assign({}, rec, value, { projectId, participants: value.participants || participants });
  writeJson(crossFile(projectId), merged);
  return true;
}

function listEmployeePrivate(officeId) {
  const dir = path.join(officeDir(officeId), 'employee');
  try { return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')); }
  catch (e) { return []; }
}

module.exports = {
  readEmployeePrivate, writeEmployeePrivate,
  readOfficeShared, writeOfficeShared,
  readCrossShared, writeCrossShared,
  listEmployeePrivate,
  base, officeDir, empFile, officeFile, crossFile,
};
