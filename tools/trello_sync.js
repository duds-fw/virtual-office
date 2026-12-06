#!/usr/bin/env node
'use strict';
/**
 * trello_sync.js — reconcile the office board with its Trello mirror once.
 *
 * Run by hand after moving cards, or from the office's cadence. Exit 0 when
 * the board reconciled, 1 when it could not (missing credentials, Trello
 * refused, ...).
 */

const { syncTrello } = require('../trello-sync');

syncTrello()
  .then((r) => {
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  })
  .catch((e) => {
    console.error('[trello-sync] ' + e.message);
    process.exit(1);
  });
