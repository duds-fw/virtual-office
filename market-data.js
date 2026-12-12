'use strict';
/**
 * market-data.js — market data for the Virtual Stockbroker Company.
 *
 * One normalized shape for every market family:
 *
 *   { symbol, market, currency, bars: [{ t: 'YYYY-MM-DD', o, h, l, c, v }] }
 *
 * Bars are daily, sorted oldest first, and carry no future data. Everything
 * downstream — the backtester, the portfolio, the risk engine, the report —
 * reads this shape and nothing else, so a new market family is an adapter,
 * not a change to the consumers.
 *
 * Providers, all reachable from this host without an API key:
 *
 *   nasdaq        US equities, ETFs and index levels
 *   frankfurter   FX reference rates (ECB)
 *   binance       crypto spot
 *   binance_perp  crypto perpetual futures
 *   kraken        XMR/USD spot, keyless public OHLC
 *   alphavantage  daily OHLCV for any symbol — disabled until a key is set
 *
 * A provider that fails returns an error for that symbol and leaves the
 * cached series alone. One broken feed must not stop the office working.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');

// Wire the AlphaVantage credential into the process when it is supplied as a
// file rather than an exported variable: the owner keeps the key in
// /home/stocks/alphavantage.env (or .secret), and the service must carry it
// into process.env so the traditional-futures family can be enabled. This is
// skipped in the test harness (AGENCY_STATE_DIR set) so the gap assertions
// stay deterministic.
function loadAlphaVantageKeyFromFile() {
  const candidates = [
    '/home/stocks/alphavantage.env',
    '/home/stocks/alphavantage.secret',
    '/home/stocks/live-secret/alphavantage.secret',
  ];
  for (const f of candidates) {
    try {
      const raw = fs.readFileSync(f, 'utf8').trim();
      const line = raw.split(/\r?\n/).find((l) => l.startsWith('ALPHAVANTAGE_API_KEY='));
      const val = line ? line.slice('ALPHAVANTAGE_API_KEY='.length).trim() : raw;
      if (val) return val;
    } catch (e) { /* try next */ }
  }
  return '';
}
if (!process.env.AGENCY_STATE_DIR && !process.env.ALPHAVANTAGE_API_KEY) {
  const k = loadAlphaVantageKeyFromFile();
  if (k) process.env.ALPHAVANTAGE_API_KEY = k;
}

const { STATE: STATE_DIR } = require('./site-paths');
const CACHE_DIR = path.join(STATE_DIR, 'market');
const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const FETCH_TIMEOUT_MS = 20_000;
const HISTORY_DAYS = 420;

if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

// ---------------------------------------------------------------- helpers

function cacheKey(provider, symbol) {
  return `${provider}-${String(symbol).replace(/[^A-Za-z0-9._-]/g, '_')}.json`;
}

function cachePath(provider, symbol) {
  return path.join(CACHE_DIR, cacheKey(provider, symbol));
}

async function httpGet(url, { json = true } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: json ? 'application/json' : 'text/csv,*/*' },
    });
    if (!res.ok) throw new Error(`http ${res.status}`);
    return json ? await res.json() : await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/** Strip the presentation the providers add: `$1,234.50` -> 1234.5 */
function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/[$,%\s]/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** `10/20/2026` -> `2026-10-20`. Ambiguous US format, so it is parsed as US. */
function usDate(v) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v).trim());
  if (!m) return null;
  return `${m[3]}-${String(m[1]).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`;
}

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

function daysAgo(n, now = Date.now()) {
  return isoDate(new Date(now - n * 24 * 60 * 60 * 1000));
}

/**
 * Drop bars with no price, sort oldest first, and remove duplicate days.
 *
 * The bar date is always an ISO day. A cache written by hand, or by an
 * earlier version of this office, may carry an epoch instead; it is
 * converted here so that every consumer — the backtester, the integrity
 * check, the reports — sees one shape and the calendar checks mean something.
 *
 * `session` names the market the bars belong to. A bar dated after that
 * market's last closed session is a bar for a session that is still running,
 * or for a day that has not happened yet; it is held back rather than
 * normalised into the series, so the office never marks the book on a price
 * the market has not settled. `now` is the moment the answer is judged at.
 */
function normalizeBars(bars, { session = null, now = Date.now() } = {}) {
  const cutoff = session ? latestCompleteSession(session, now) : null;
  const seen = new Map();
  for (const b of bars || []) {
    if (!b) continue;
    const t = isoDay(b.t);
    if (!t) continue;
    if (cutoff && t > cutoff) continue;
    const c = num(b.c);
    if (c === null || c <= 0) continue;
    seen.set(t, {
      t,
      o: num(b.o) ?? c,
      h: num(b.h) ?? c,
      l: num(b.l) ?? c,
      c,
      v: num(b.v) ?? 0,
    });
  }
  return [...seen.values()].sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
}

/** An ISO day from an ISO day or an epoch timestamp. */
function isoDay(t) {
  if (typeof t === 'string') {
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(t.trim());
    return m ? m[1] : null;
  }
  if (typeof t === 'number' && Number.isFinite(t)) {
    const ms = t > 1e11 ? t : t * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  }
  return null;
}

/**
 * When each market's session closes, in the market's own time.
 *
 * A feed publishes a bar for the session that is running. That bar is not a
 * close: the market has not settled, and pricing the book against it marks
 * the office on a price nobody has traded at yet. Each adapter therefore
 * names its session, and `normalizeBars` holds back every bar dated after
 * that session has ended.
 *
 * `close` is the local time of day the session ends. `nextDay` marks a
 * session whose bar carries the day it starts and ends at the close of the
 * following day — a crypto daily bar closes when the UTC day ends.
 */
const SESSIONS = {
  nasdaq: { tz: 'America/New_York', close: [16, 0] },
  frankfurter: { tz: 'Europe/Berlin', close: [16, 0] },
  binance: { tz: 'UTC', close: [0, 0], nextDay: true },
  binance_perp: { tz: 'UTC', close: [0, 0], nextDay: true },
  kraken: { tz: 'UTC', close: [0, 0], nextDay: true },
  alphavantage: { tz: 'America/New_York', close: [16, 0] },
};

const LOCAL_FORMATS = new Map();

/** The wall clock of a market's own timezone at a moment in time. */
function localParts(ts, tz) {
  let fmt = LOCAL_FORMATS.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    LOCAL_FORMATS.set(tz, fmt);
  }
  const raw = {};
  for (const p of fmt.formatToParts(new Date(ts))) {
    if (p.type !== 'literal') raw[p.type] = p.value;
  }
  return {
    date: `${raw.year}-${raw.month}-${raw.day}`,
    hour: Number(raw.hour) % 24,
    minute: Number(raw.minute),
  };
}

/**
 * The last session that has ended, as an ISO day.
 *
 * `null` when the market is not one the office knows, in which case no bar
 * is held back and the series is whatever the provider sent.
 */
function latestCompleteSession(session, now = Date.now()) {
  const s = typeof session === 'string' ? SESSIONS[session] : session;
  if (!s) return null;
  const local = localParts(now, s.tz);
  const previous = isoDate(new Date(new Date(`${local.date}T00:00:00Z`).getTime() - 24 * 60 * 60 * 1000));
  if (s.nextDay) return previous;
  const [h, m] = s.close;
  const closed = local.hour > h || (local.hour === h && local.minute >= m);
  return closed ? local.date : previous;
}

// ---------------------------------------------------------------- providers

/** US equities, ETFs and index levels from the Nasdaq public quote history. */
async function fetchNasdaq(symbol, assetClass, now = Date.now()) {
  const url =
    `https://api.nasdaq.com/api/quote/${encodeURIComponent(symbol)}/historical` +
    `?assetclass=${assetClass}&fromdate=${daysAgo(HISTORY_DAYS, now)}&todate=${daysAgo(0, now)}&limit=9999`;
  const body = await httpGet(url);
  const rows = body && body.data && body.data.tradesTable && body.data.tradesTable.rows;
  if (!Array.isArray(rows) || !rows.length) {
    throw new Error((body && body.status && body.status.rCode) || 'no rows');
  }
  const bars = rows.map((r) => ({
    t: usDate(r.date),
    o: r.open,
    h: r.high,
    l: r.low,
    c: r.close,
    v: r.volume,
  }));
  return { bars: normalizeBars(bars, { session: 'nasdaq', now }), currency: 'USD' };
}

/**
 * FX reference rates.
 *
 * A pair is quoted as USD per one unit of the currency: base=EUR, quote=USD
 * gives the EURUSD rate. Frankfurter serves exactly that, so no inversion
 * happens here and the pair means what it says.
 */
async function fetchFrankfurter(base, quote, now = Date.now()) {
  const from = daysAgo(HISTORY_DAYS, now);
  const to = daysAgo(0, now);
  const url = `https://api.frankfurter.dev/v1/${from}..${to}?base=${base}&symbols=${quote}`;
  const body = await httpGet(url);
  const rates = body && body.rates;
  if (!rates || typeof rates !== 'object') throw new Error('no rates');
  const bars = [];
  for (const [date, row] of Object.entries(rates)) {
    const r = num(row && row[quote]);
    if (r === null || r <= 0) continue;
    bars.push({ t: date, o: r, h: r, l: r, c: r, v: 0 });
  }
  if (!bars.length) throw new Error('no usable rates');
  return { bars: normalizeBars(bars, { session: 'frankfurter', now }), currency: 'USD' };
}

/** Crypto spot and perpetual futures, daily klines. */
async function fetchBinance(symbol, market, now = Date.now()) {
  const base = market === 'futures' ? 'https://fapi.binance.com/fapi/v1/klines' : 'https://api.binance.com/api/v3/klines';
  const url = `${base}?symbol=${encodeURIComponent(symbol)}&interval=1d&limit=1000`;
  const rows = await httpGet(url);
  if (!Array.isArray(rows) || !rows.length) throw new Error('no klines');
  const bars = rows.map((k) => ({
    t: isoDate(new Date(Number(k[0]))),
    o: k[1],
    h: k[2],
    l: k[3],
    c: k[4],
    v: k[5],
  }));
  return {
    bars: normalizeBars(bars, { session: market === 'futures' ? 'binance_perp' : 'binance', now }),
    currency: 'USDT',
  };
}

/**
 * XMR/USD daily OHLCV from Kraken's keyless public OHLC endpoint.
 *
 * Kraken quotes this pair in USD directly, unlike the USDT spot feeds, so no
 * conversion is needed. The response key carries Kraken's legacy asset
 * prefixes (XMRUSD comes back as XXMRZUSD), so the rows are found by shape
 * rather than by name. A row is [time, open, high, low, close, vwap, volume,
 * count]; `time` is the UTC start of the daily candle.
 */
async function fetchKraken(symbol, now = Date.now()) {
  const url =
    `https://api.kraken.com/0/public/OHLC?pair=${encodeURIComponent(symbol)}&interval=1440`;
  const body = await httpGet(url);
  if (Array.isArray(body && body.error) && body.error.length) {
    throw new Error(body.error.join('; '));
  }
  const result = body && body.result;
  if (!result || typeof result !== 'object') throw new Error('no result');
  const rows = Object.values(result).find((v) => Array.isArray(v) && v.length);
  if (!rows) throw new Error('no ohlc');
  const bars = rows.map((k) => ({
    t: isoDate(new Date(Number(k[0]) * 1000)),
    o: k[1],
    h: k[2],
    l: k[3],
    c: k[4],
    v: k[6],
  }));
  return { bars: normalizeBars(bars, { session: 'kraken', now }), currency: 'USD' };
}

/**
 * Daily OHLCV for any symbol. Off until the owner supplies a key.
 *
 * AlphaVantage's free tier allows `outputsize=compact` (the trailing ~100
 * sessions); `outputsize=full` is premium-only. The free key still serves
 * enough history to backtest a rule, so the office tries full, falls back
 * to compact on the premium gate, and survives either way.
 *
 * The free tier advertises ONE request per second. Every request this
 * adapter makes goes through `paceAlphaVantage`, so two calls are never
 * issued closer than `ALPHAVANTAGE_MIN_INTERVAL_MS` apart, however many
 * symbols are refreshed and however many processes refresh them: the desk
 * (the server process) and a hand-run `market-data.js refresh` share one
 * key and one slot, published through a small file next to the cache. The
 * pacing lives here, so the keyless providers are not slowed down by the
 * one provider that needs it.
 *
 * Whether the key may have the full history is settled ONCE per process:
 * the first symbol finds out, and every symbol after it — in this and any
 * later refresh — asks for that size directly, so no refresh re-probes a
 * tier that is already known and spends a call to learn it again.
 *
 * The advertised one-second gap is a boundary the provider enforces from
 * its side of the wire: measured live on 2026-11-10, two requests spaced
 * exactly 1000 ms apart still drew the rate-limit note, while 1500 ms was
 * served every time. The office therefore paces with headroom rather than
 * exactly at the advertised line, and the daily quota (25 calls) has the
 * room for it — see the quota report in docs/business-reports.
 */
const ALPHAVANTAGE_MIN_INTERVAL_MS = 1500;

/**
 * The gap between two AlphaVantage requests.
 *
 * Read on every call, so the harness may set it to 0 and run without
 * waiting. The production default is the free tier's own limit.
 */
function alphaVantageIntervalMs() {
  const raw = Number(process.env.ALPHAVANTAGE_MIN_INTERVAL_MS);
  return Number.isFinite(raw) && raw >= 0 ? raw : ALPHAVANTAGE_MIN_INTERVAL_MS;
}

// When the last request went out: in this process, and in the file the whole
// site publishes. Two processes on one key must not take the same slot, so
// the file — not only this process's memory — is what holds them apart.
let avLastRequestAt = 0;
let avGate = Promise.resolve();
const ALPHAVANTAGE_PACE_FILE = path.join(CACHE_DIR, '.alphavantage-pace.json');

/** The newest slot any process recorded, or 0 when the file cannot be read. */
function sharedAlphaVantageLastRequestAt() {
  try {
    const raw = JSON.parse(fs.readFileSync(ALPHAVANTAGE_PACE_FILE, 'utf8'));
    const at = raw && Number(raw.lastRequestAt);
    return Number.isFinite(at) && at > 0 ? at : 0;
  } catch (e) {
    return 0;
  }
}

/**
 * Publish the slot this request takes, before the request goes out.
 *
 * A file that cannot be written degrades to in-process pacing — it never
 * fails a fetch the provider would have served.
 */
function publishAlphaVantageSlot(at) {
  try {
    fs.writeFileSync(ALPHAVANTAGE_PACE_FILE, JSON.stringify({ lastRequestAt: at }), 'utf8');
    return true;
  } catch (e) {
    return false;
  }
}

/** Wait for the free tier's next slot, then take it. */
function paceAlphaVantage() {
  const slot = avGate.then(async () => {
    const interval = alphaVantageIntervalMs();
    for (;;) {
      // The clock is re-read after every wait: a timer that wakes a
      // millisecond early must not shorten the gap the tier allows.
      for (;;) {
        const last = Math.max(avLastRequestAt, sharedAlphaVantageLastRequestAt());
        const wait = last + interval - Date.now();
        if (wait <= 0) break;
        await new Promise((r) => setTimeout(r, wait));
      }
      const at = Date.now();
      avLastRequestAt = at;
      publishAlphaVantageSlot(at);
      // A peer that published a later slot while this one was written owns
      // the line: wait that slot out too, or the two requests go out inside
      // the same window.
      if (sharedAlphaVantageLastRequestAt() <= at) break;
    }
  });
  avGate = slot.catch(() => {});
  return slot;
}

// The API key, resolved once per process and cached. It comes from
// ALPHAVANTAGE_API_KEY, or from a credential file the owner keeps beside
// this checkout — the desk runs bare, with no shell wrapper to export the
// variable, so the file is what carries the key into the process. The key
// is never logged or echoed here: it is read, kept and used, nothing else.
let avApiKeyCache = null;

/** The key in use, or '' when none can be found. Never throws, never logs. */
function alphaVantageApiKey() {
  if (avApiKeyCache !== null) return avApiKeyCache;
  let key = '';
  try {
    key = (process.env.ALPHAVANTAGE_API_KEY || '').trim();
  } catch (e) { key = ''; }
  if (!key) {
    key = loadAlphaVantageKeyFromFile();
  }
  avApiKeyCache = key;
  return key;
}

// The entitlement of this process: null until the key's tier is settled.
// It is NOT reset per refresh — a tier that is already known is not paid
// for again, so a refresh costs no probe. A different key is a different
// entitlement, and `alphaVantageEntitlement` re-settles on a key change.
let avEntitlement = null;
let avEntitlementKey = null;

/** The entitlement of the key in use, or null when it is not settled yet. */
function alphaVantageEntitlement() {
  const key = process.env.ALPHAVANTAGE_API_KEY || '';
  if (key !== avEntitlementKey) {
    // A different key is a different entitlement.
    avEntitlement = null;
    avEntitlementKey = key;
  }
  return avEntitlement;
}

/** Record what the key is entitled to, for the rest of the refresh. */
function settleAlphaVantageEntitlement(size) {
  avEntitlement = size;
  avEntitlementKey = process.env.ALPHAVANTAGE_API_KEY || '';
}

/**
 * The premium gate, in the provider's own words.
 *
 * A rate limit is NOT a premium gate: the two are told apart here, so a
 * throttled key is reported as throttled instead of being quietly moved
 * down to a smaller history. The distinction matters more than it looks:
 * the provider's throttle note advertises the premium URL, so a plain
 * "premium" match would mistake a throttled key for a gated one, retry on
 * compact inside the same burst window, and spend a second call of the
 * quota to get the same refusal.
 */
function isPremiumGate(body) {
  const message = [body && body['Error Message'], body && body.Note, body && body.Information]
    .filter((m) => typeof m === 'string')
    .join(' ');
  // The free tier's gate names the size it refuses.
  if (/outputsize/i.test(message)) return true;
  // The throttle note in the provider's own words; it carries the premium
  // URL, so it must be recognised before "premium" is allowed to match.
  if (/requests per|call frequency|rate.?limit/i.test(message)) return false;
  return /premium/i.test(message);
}

/** One AlphaVantage request, at the free tier's pace. */
async function alphaVantageRequest(symbol, outputsize) {
  const key = process.env.ALPHAVANTAGE_API_KEY || '';
  const url =
    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(symbol)}` +
    `&outputsize=${outputsize}&apikey=${encodeURIComponent(key)}`;
  await paceAlphaVantage();
  return httpGet(url);
}

/**
 * Daily OHLCV for one symbol.
 *
 * `outputsize` is the size the caller insists on. Left unset, the size the
 * key is entitled to is used, and the entitlement is settled the first time
 * the provider answers: a premium gate is remembered for the whole process,
 * so every later refresh asks for compact and costs one call per symbol.
 */
async function fetchAlphaVantage(symbol, outputsize = null, now = Date.now()) {
  if (!process.env.ALPHAVANTAGE_API_KEY) throw new Error('ALPHAVANTAGE_API_KEY not set');
  const settled = alphaVantageEntitlement();
  const size = outputsize || settled || 'full';
  const body = await alphaVantageRequest(symbol, size);
  const series = body && body['Time Series (Daily)'];
  if (!series || typeof series !== 'object') {
    // The premium gate: the full history is not on this plan. Settle the
    // entitlement for the rest of the refresh and ask for compact instead.
    if (size === 'full' && isPremiumGate(body)) {
      settleAlphaVantageEntitlement('compact');
      return fetchAlphaVantage(symbol, 'compact', now);
    }
    throw new Error((body && body['Error Message']) || (body && body.Note) || (body && body.Information) || 'no series');
  }
  if (size === 'full') settleAlphaVantageEntitlement('full');
  else if (settled) settleAlphaVantageEntitlement(settled);
  const bars = Object.entries(series).map(([date, row]) => ({
    t: date,
    o: row['1. open'],
    h: row['2. high'],
    l: row['3. low'],
    c: row['4. close'],
    v: row['5. volume'],
  }));
  return { bars: normalizeBars(bars, { session: 'alphavantage', now }), currency: 'USD' };
}

// ---------------------------------------------------------------- public API

function hasRequiredKey(requires) {
  if (!requires) return true;
  const key = String(requires).trim();
  return Boolean(process.env[key]);
}


/**
 * The full list of instruments the office may trade, as flat specs.
 * `enabled` is false for a family whose provider cannot serve it today.
 */
function universe() {
  const specs = [];
  for (const [market, def] of Object.entries(config.markets)) {
    if (market === 'fx') {
      for (const sym of def.symbols) {
        specs.push({
          market,
          symbol: `${sym}${def.quote}`,
          provider: def.provider,
          assetClass: def.assetClass,
          calendar: def.calendar,
          currency: def.currency,
          base: sym,
          quote: def.quote,
          enabled: true,
        });
      }
      continue;
    }
    if (market === 'futures') {
      for (const sym of def.symbols) {
        specs.push({
          market,
          symbol: `${sym}-PERP`,
          provider: def.provider,
          assetClass: def.assetClass,
          calendar: def.calendar,
          currency: def.currency,
          binanceSymbol: sym,
          enabled: true,
        });
      }
      const trad = def.traditional;
      for (const sym of trad.symbols || []) {
        specs.push({
          market,
          symbol: sym,
          provider: trad.provider,
          assetClass: trad.assetClass || def.assetClass,
          // A traditional future trades on its own calendar, not on the
          // crypto family's. When the family declares one it wins; the
          // family's own calendar is only the fallback.
          calendar: trad.calendar || def.calendar,
          currency: 'USD',
          enabled: Boolean(trad.enabled) && hasRequiredKey(trad.requires),
          requires: trad.requires,
        });
      }
      continue;
    }
    for (const sym of def.symbols) {
      specs.push({
        market,
        symbol: sym,
        provider: def.provider,
        assetClass: def.assetClass,
        calendar: def.calendar,
        currency: def.currency,
        enabled: true,
      });
    }
  }
  return specs;
}

/**
 * What the office cannot trade today, and what stands in the way.
 *
 * A family that is switched off is a gap the owner must see even when it lists
 * no instruments: the family is in scope, the adapter is written, and one
 * provider key is all that separates it from trading. Reporting only the
 * disabled instruments would hide that case entirely.
 */
function gaps() {
  const out = [];
  for (const [market, def] of Object.entries(config.markets)) {
    const trad = def.traditional;
    if (trad && (trad.enabled === false || !hasRequiredKey(trad.requires))) {
      out.push({
        market,
        scope: `${def.label} — traditional contracts`,
        requires: trad.requires || 'a provider key',
        note: trad.note || '',
        symbols: trad.symbols || [],
      });
    }
  }
  for (const spec of universe()) {
    if (spec.enabled) continue;
    if (out.some((g) => g.market === spec.market)) continue;
    out.push({
      market: spec.market,
      scope: `${spec.symbol}`,
      requires: spec.requires || 'a provider',
      note: '',
      symbols: [spec.symbol],
    });
  }
  return out;
}

/**
 * The sessions a series should have between its first and last bar.
 *
 * A market that trades weekdays has no weekend bars; a market that trades
 * every day has no gaps at all. A holiday is a single missing session, so
 * the office looks for holes — a stretch of missing sessions — rather than
 * for a missing session, which a holiday would look like.
 */
function sessionGaps(dates, calendar) {
  const present = new Set(dates);
  let missing = 0;
  let longest = 0;
  let run = 0;
  const end = dates[dates.length - 1];
  for (let d = new Date(`${dates[0]}T00:00:00Z`); d <= new Date(`${end}T00:00:00Z`); ) {
    const iso = d.toISOString().slice(0, 10);
    const day = d.getUTCDay();
    const trades = calendar === 'daily' || (day !== 0 && day !== 6);
    if (trades && !present.has(iso)) {
      missing += 1;
      run += 1;
      if (run > longest) longest = run;
    } else if (present.has(iso)) {
      // A weekend is not a hole: the run counts the sessions that are absent,
      // and only a bar that is present ends it.
      run = 0;
    }
    d = new Date(d.getTime() + 86400000);
  }
  return { missing, longest, expected: dates.length + missing };
}

/**
 * A compact view of every instrument the office trades on.
 *
 * The agents cannot run a command, so they read this file instead of the
 * cache: it carries the few numbers a judgement needs — where the series
 * ends, how it moved, whether the history has holes — and the office's own
 * integrity verdict on it. The verdict is code, not an opinion: an
 * instrument that fails is not tradable today.
 *
 * Every check is about the data. A large one-session move is judged against
 * what the asset class can do (see config.dataIntegrity), so an earnings gap
 * is allowed and a bad print is not.
 */
function summary({ today = null } = {}) {
  const out = [];
  const limits = config.dataIntegrity;
  for (const spec of universe()) {
    const bars = series(spec.symbol);
    if (!bars || !bars.length) {
      // The row keeps the shape of every other row. A consumer that reads a
      // field off a tradable instrument must not have to guess whether the
      // field is missing because the instrument has no data or because this
      // row is a different kind of object.
      out.push({
        symbol: spec.symbol,
        market: spec.market,
        provider: spec.provider,
        assetClass: spec.assetClass || null,
        currency: spec.currency,
        bars: 0,
        from: null,
        to: null,
        last: null,
        ret1d: null,
        ret5d: null,
        ret20d: null,
        maxMovePct: null,
        maxMoveAt: null,
        maxMoveLimitPct: limits.maxSessionMove[spec.assetClass] ?? limits.maxSessionMove.stocks,
        moveCorroboration: null,
        missingSessions: null,
        longestHole: null,
        longestFlatRun: null,
        ageDays: null,
        tradable: false,
        reasons: ['no cached series'],
      });
      continue;
    }
    const closes = bars.map((b) => b.c);
    const last = closes[closes.length - 1];
    const ret = (n) => {
      if (closes.length <= n) return null;
      const prev = closes[closes.length - 1 - n];
      return prev ? last / prev - 1 : null;
    };
    let maxMove = 0;
    let maxMoveAt = null;
    let maxMoveIdx = -1;
    let flatRun = 0;
    let longestFlat = 0;
    for (let i = 1; i < closes.length; i += 1) {
      const prev = closes[i - 1];
      const move = prev ? Math.abs(closes[i] / prev - 1) : 0;
      if (move > maxMove) {
        maxMove = move;
        maxMoveAt = bars[i].t;
        maxMoveIdx = i;
      }
      if (closes[i] === prev) {
        flatRun += 1;
        if (flatRun > longestFlat) longestFlat = flatRun;
      } else {
        flatRun = 0;
      }
    }
    const lastBar = bars[bars.length - 1].t;
    const ageMs = today
      ? new Date(`${today}T00:00:00Z`).getTime() - new Date(`${lastBar}T00:00:00Z`).getTime()
      : NaN;
    const ageDays = Number.isFinite(ageMs) ? Math.round(ageMs / 86400000) : null;
    const idr = toIdr(last, spec.currency);
    const holes = sessionGaps(
      bars.map((b) => b.t),
      spec.calendar
    );
    const missingPct = holes.expected ? holes.missing / holes.expected : 0;
    const moveLimit =
      limits.maxSessionMove[spec.assetClass] ?? limits.maxSessionMove.stocks;

    const reasons = [];
    if (ageDays !== null && ageDays > limits.maxAgeDays) {
      reasons.push(`last bar ${lastBar} is ${ageDays} days old`);
    }
    if (longestFlat >= limits.maxFlatSessions) {
      reasons.push(`price unchanged for ${longestFlat} sessions`);
    }
    if (holes.longest > limits.maxHoleSessions) {
      reasons.push(`${holes.longest} consecutive sessions missing from the history`);
    }
    if (missingPct > limits.maxMissingPct) {
      reasons.push(`${(missingPct * 100).toFixed(1)}% of expected sessions missing`);
    }
    let moveCorroboration = null;
    if (maxMove > moveLimit) {
      const cor = corroborateMove(bars, maxMoveIdx, limits.corroboration);
      if (cor.ok) {
        // The move is bigger than the class can usually make, but the price
        // holds up: the closes are inside their own ranges and the session
        // traded hard. The evidence travels with the row, so the verdict can
        // be audited rather than taken on trust.
        moveCorroboration = {
          at: maxMoveAt,
          pct: maxMove,
          volumeMultiple: cor.volumeMultiple,
          volume: cor.volume,
          medianVolume: cor.medianVolume,
          rangeOk: cor.rangeOk,
        };
      } else {
        reasons.push(
          `move of ${(maxMove * 100).toFixed(1)}% on ${maxMoveAt} is beyond what a ${spec.assetClass || 'price'} can do`
        );
      }
    }
    if (idr === null) reasons.push(`currency ${spec.currency} cannot be valued in IDR`);

    out.push({
      symbol: spec.symbol,
      market: spec.market,
      provider: spec.provider,
      assetClass: spec.assetClass || null,
      currency: spec.currency,
      bars: bars.length,
      from: bars[0].t,
      to: lastBar,
      last,
      ret1d: ret(1),
      ret5d: ret(5),
      ret20d: ret(20),
      maxMovePct: maxMove,
      maxMoveAt,
      maxMoveLimitPct: moveLimit,
      moveCorroboration,
      maxMoveLimitPct: moveLimit,
      missingSessions: holes.missing,
      longestHole: holes.longest,
      longestFlatRun: longestFlat,
      ageDays,
      tradable: reasons.length === 0,
      reasons,
    });
  }
  return out;
}


/**
 * The median volume of the sessions before one.
 *
 * Returns null when the series carries no volume at all — a daily reference
 * rate has none, and no multiple of nothing corroborates anything.
 */
function medianVolume(bars, idx, window) {
  const vols = bars
    .slice(Math.max(0, idx - window), idx)
    .map((b) => Number(b.v) || 0)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (!vols.length) return null;
  const mid = Math.floor(vols.length / 2);
  return vols.length % 2 ? vols[mid] : (vols[mid - 1] + vols[mid]) / 2;
}

/** A close that sits inside its own session's range is a price that traded. */
function closeInRange(bar) {
  if (!bar) return false;
  const h = Number(bar.h);
  const l = Number(bar.l);
  const c = Number(bar.c);
  if (!Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(c)) return false;
  if (h <= 0 || l <= 0) return false;
  return c >= Math.min(l, h) - 1e-9 && c <= Math.max(l, h) + 1e-9;
}

/**
 * Corroboration for a one-session move that breaks the class ceiling.
 *
 * A move past the ceiling is only allowed when the price is confirmed the
 * way an earnings gap is confirmed: the session's close sits inside its own
 * high/low range, and the session traded at least `minVolumeMultiple` times
 * its trailing median volume. Both closes that make the move have to hold
 * up — a corrupt base close is exactly what a 30% move usually is. No volume
 * evidence means no corroboration, and the ceiling stands.
 */
function corroborateMove(bars, idx, corroboration) {
  const cur = bars[idx];
  const prev = bars[idx - 1];
  const rangeOk = closeInRange(cur) && closeInRange(prev);
  const median = medianVolume(bars, idx, corroboration.volumeWindow);
  const volume = Number(cur && cur.v) || 0;
  const multiple = median ? volume / median : null;
  return {
    ok: rangeOk && multiple !== null && multiple >= corroboration.minVolumeMultiple,
    rangeOk,
    volume,
    medianVolume: median,
    volumeMultiple: multiple,
  };
}

/** The cached series for one instrument, or null when it has never been fetched. */
function readCache(spec) {
  const p = cachePath(spec.provider, spec.symbol);
  if (!fs.existsSync(p)) return null;
  try {
    const body = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!body || typeof body !== 'object') return null;
    // The cache is normalised on the way out, not only on the way in: a file
    // written by hand still reaches the office as a series it can measure.
    return { ...body, bars: normalizeBars(body.bars) };
  } catch (e) {
    return null;
  }
}

/**
 * Write the cache for one instrument.
 *
 * The write MERGES the new bars into the cached ones rather than replacing
 * them. A provider that answers with a shorter series — a window that lost
 * its older rows — must not shorten the history the office has already
 * measured against; the days the new payload carries win, because a provider
 * may correct a past bar, and the days it omits stay, because the office has
 * no better source for them.
 *
 * The merge is bounded by the market's session, so a bar for a session that
 * is still open cannot come back to life out of the old cache.
 */
function writeCache(spec, payload, now = Date.now()) {
  const p = cachePath(spec.provider, spec.symbol);
  const existing = readCache(spec);
  const bars = normalizeBars(
    [...((existing && existing.bars) || []), ...((payload && payload.bars) || [])],
    { session: spec.provider, now }
  );
  const merged = { ...(existing || {}), ...(payload || {}), bars };
  fs.writeFileSync(p, JSON.stringify(merged), 'utf8');
  return merged;
}

/**
 * Fetch one instrument and cache it. Returns the cached series on failure
 * with `stale: true`, so a provider outage degrades to yesterday's data
 * instead of taking the office's research down with it.
 */
async function refresh(spec) {
  const existing = readCache(spec);
  try {
    let fetched;
    if (spec.provider === 'nasdaq') fetched = await fetchNasdaq(spec.symbol, spec.assetClass);
    else if (spec.provider === 'frankfurter') fetched = await fetchFrankfurter(spec.base, spec.quote);
    else if (spec.provider === 'binance') fetched = await fetchBinance(spec.binanceSymbol || spec.symbol, 'spot');
    else if (spec.provider === 'binance_perp') fetched = await fetchBinance(spec.binanceSymbol || spec.symbol, 'futures');
    else if (spec.provider === 'kraken') fetched = await fetchKraken(spec.symbol);
    else if (spec.provider === 'alphavantage') {
      // The free tier's pace and the entitlement live in the adapter, so the
      // keyless providers are not slowed down by the one provider that needs it.
      fetched = await fetchAlphaVantage(spec.symbol);
    } else throw new Error(`unknown provider ${spec.provider}`);


    const payload = {
      symbol: spec.symbol,
      market: spec.market,
      provider: spec.provider,
      currency: fetched.currency || spec.currency,
      fetchedAt: Date.now(),
      bars: fetched.bars,
    };
    const written = writeCache(spec, payload);
    return { ok: true, ...written };
  } catch (e) {
    if (existing) return { ok: false, stale: true, error: e.message, ...existing };
    return { ok: false, stale: false, error: e.message, symbol: spec.symbol, market: spec.market, bars: [] };
  }
}

/** Refresh everything that is enabled. One line per instrument, no payloads. */
async function refreshAll() {
  const results = [];
  for (const spec of universe()) {
    if (!spec.enabled) {
      results.push({ symbol: spec.symbol, market: spec.market, ok: false, skipped: true, reason: spec.requires || 'disabled' });
      continue;
    }
    const r = await refresh(spec);
    results.push({
      symbol: r.symbol,
      market: r.market,
      ok: r.ok,
      stale: Boolean(r.stale),
      bars: (r.bars || []).length,
      last: (r.bars || []).length ? r.bars[r.bars.length - 1].t : null,
      error: r.error || null,
    });
  }
  return results;
}

/** The cached series for one instrument symbol, or null. */
function series(symbol) {
  const spec = universe().find((s) => s.symbol === symbol);
  if (!spec) return null;
  const cached = readCache(spec);
  return cached ? cached.bars : null;
}

/** The most recent close for an instrument, or null. */
function lastPrice(symbol) {
  const bars = series(symbol);
  if (!bars || !bars.length) return null;
  return bars[bars.length - 1].c;
}

/**
 * The USD/IDR rate, used to value everything in the owner's currency.
 * Frankfurter quotes 1 USD in IDR directly.
 */
function idrPerUsd() {
  const p = path.join(CACHE_DIR, 'fx-usdidr.json');
  if (!fs.existsSync(p)) return null;
  try {
    const body = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Number(body.rate) || null;
  } catch (e) {
    return null;
  }
}

/** Refresh the USD/IDR rate. Cached for the day. */
async function refreshFxRate() {
  const p = path.join(CACHE_DIR, 'fx-usdidr.json');
  const existing = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
  const today = isoDate(new Date());
  if (existing && existing.date === today) return existing;
  const body = await httpGet('https://api.frankfurter.dev/v1/latest?base=USD');
  const rate = num(body && body.rates && body.rates.IDR);
  if (!rate) throw new Error('no IDR rate');
  const payload = { date: today, rate, fetchedAt: Date.now() };
  fs.writeFileSync(p, JSON.stringify(payload), 'utf8');
  return payload;
}

/** Convert a price in a foreign currency into IDR. */
function toIdr(price, currency) {
  const v = Number(price);
  if (!Number.isFinite(v)) return null;
  if (currency === 'IDR') return v;
  if (currency === 'USD' || currency === 'USDT') {
    const rate = idrPerUsd();
    return rate ? v * rate : null;
  }
  // Any other currency is quoted against USD through the same rate table.
  return null;
}

/**
 * Pure price-threshold crossing check for the owner-notify path.
 *
 * True only when two consecutive closes finish on opposite sides of the
 * threshold. This module has no notify channel, and importing server.js here
 * would be circular, so the check stays pure and the desk owns the message.
 * Wire it in `server.js` from the daily market refresh: read the level from
 * `config.markets.xmr.ownerAlertPriceUsd`, the previous close from
 * `series('XMRUSD')`, and send one owner message through
 * `notifyOwnerOfProviderState` / the `/api/client/notify` channel.
 */
function crossThreshold(price, threshold, previous) {
  const p = num(price);
  const t = num(threshold);
  const prev = num(previous);
  if (p === null || t === null || prev === null) return false;
  return (p - t) * (prev - t) < 0;
}

module.exports = {
  universe,
  gaps,
  summary,
  refresh,
  refreshAll,
  series,
  lastPrice,
  idrPerUsd,
  refreshFxRate,
  toIdr,
  normalizeBars,
  latestCompleteSession,
  SESSIONS,
  // The adapters and the cache writer are exported so the harness can
  // measure them against a stubbed provider instead of a live one.
  fetchNasdaq,
  fetchFrankfurter,
  fetchKraken,
  fetchAlphaVantage,
  crossThreshold,
  ALPHAVANTAGE_MIN_INTERVAL_MS,
  ALPHAVANTAGE_PACE_FILE,
  readCache,
  writeCache,
  CACHE_DIR,
};

// ------------------------------------------------------------------ CLI
// The orchestrator runs these; it has no browser and no shell of its own.
if (require.main === module) {
  const cmd = process.argv[2] || 'refresh';
  (async () => {
    try {
      if (cmd === 'refresh') {
        await refreshFxRate();
        const rows = await refreshAll();
        const ok = rows.filter((r) => r.ok).length;
        for (const r of rows) {
          const tag = r.skipped ? 'SKIP' : r.ok ? (r.stale ? 'STALE' : 'OK  ') : 'FAIL';
          console.log(
            `${tag} ${String(r.market).padEnd(9)} ${String(r.symbol).padEnd(12)} bars=${String(r.bars ?? '-').padStart(4)} last=${r.last || '-'} ${r.error || r.reason || ''}`.trim()
          );
        }
        console.log(`refreshed ${ok}/${rows.length} instruments; USD/IDR ${idrPerUsd()}`);
      } else if (cmd === 'bars') {
        const sym = process.argv[3];
        const bars = series(sym);
        console.log(JSON.stringify(bars ? bars.slice(-Number(process.argv[4] || 10)) : null));
      } else if (cmd === 'price') {
        const sym = process.argv[3];
        console.log(JSON.stringify({ symbol: sym, last: lastPrice(sym), idrPerUsd: idrPerUsd() }));
      } else {
        console.error(`unknown command ${cmd}`);
        process.exitCode = 2;
      }
    } catch (e) {
      console.error(`market-data: ${e.message}`);
      process.exitCode = 1;
    }
  })();
}
